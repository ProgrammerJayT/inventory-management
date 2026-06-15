import React, { useState } from 'react';
import { Table, Button, Modal, Form, Select, InputNumber, Input, Typography, message, Space, Dropdown } from 'antd';
import { PlusOutlined, DownloadOutlined } from '@ant-design/icons';
import { useMaterialIssues, useCreateMaterialIssue, useUpdateMaterialIssue, useRawMaterials, useProductionAreas } from '../../hooks';
import type { MaterialIssue } from '../../types';
import { ISSUE_STATUSES } from '../../types';
import { exportToPDF, exportToExcel } from '../../lib/export';
import dayjs from 'dayjs';

const { Title } = Typography;



const MaterialIssuesPage: React.FC = () => {
  const { data: issues = [], isLoading } = useMaterialIssues();
  const { data: materials = [] } = useRawMaterials();
  const { data: areas = [] } = useProductionAreas();
  const createMutation = useCreateMaterialIssue();
  const updateMutation = useUpdateMaterialIssue();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const onIssue = async () => {
    const values = await form.validateFields();
    try {
      await createMutation.mutateAsync(values);
      message.success('Material issued');
      setModalOpen(false);
      form.resetFields();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Issue failed');
    }
  };

  const onStatusChange = async (id: string, statusId: string) => {
    try {
      await updateMutation.mutateAsync({ id, data: { statusId } });
      message.success('Status updated');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Update failed');
    }
  };

  const columns = [
    { title: 'Material', dataIndex: ['rawMaterial', 'name'] },
    { title: 'SKU', dataIndex: ['rawMaterial', 'sku'], width: 120 },
    { title: 'Quantity', dataIndex: 'quantity' },
    { title: 'Unit', dataIndex: ['rawMaterial', 'unitId'], width: 80 },
    { title: 'Production Area', dataIndex: ['productionArea', 'name'] },
    {
      title: 'Issued By',
      dataIndex: 'issuedBy',
      render: (u: any) => u ? `${u.firstName} ${u.lastName}` : '-',
    },
    {
      title: 'Date',
      dataIndex: 'issuedAt',
      render: (v: string) => dayjs(v).format('DD MMM YYYY HH:mm'),
    },
    {
      title: 'Status',
      dataIndex: 'statusId',
      render: (v: string, record: MaterialIssue) => (
        <Select
          value={v}
          size="small"
          style={{ width: 130 }}
          onChange={(val) => onStatusChange(record.id, val)}
          options={ISSUE_STATUSES.map((s) => ({ label: s, value: s }))}
        />
      ),
    },
    { title: 'Notes', dataIndex: 'notes', ellipsis: true },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3}>Material Issues</Title>
        <Space>
          <Dropdown menu={{ items: [
            { key: 'pdf', label: 'Export PDF', onClick: () => {
              const cols = [
                { header: 'Material', key: 'rawMaterial.name', width: 20 },
                { header: 'SKU', key: 'rawMaterial.sku', width: 14 },
                { header: 'Quantity', key: 'quantity', width: 10 },
                { header: 'Production Area', key: 'productionArea.name', width: 18 },
                { header: 'Issued By', key: '_issuedBy', width: 18 },
                { header: 'Date', key: '_date', width: 18 },
                { header: 'Status', key: 'statusId', width: 14 },
                { header: 'Notes', key: 'notes', width: 24 },
              ];
              const rows = issues.map((i: any) => ({ ...i, _issuedBy: i.issuedBy ? `${i.issuedBy.firstName} ${i.issuedBy.lastName}` : '-', _date: dayjs(i.issuedAt).format('DD MMM YYYY HH:mm') }));
              exportToPDF({ title: 'Material Issues Report', filename: 'material-issues', columns: cols, data: rows });
            }},
            { key: 'excel', label: 'Export Excel', onClick: () => {
              const cols = [
                { header: 'Material', key: 'rawMaterial.name', width: 20 },
                { header: 'SKU', key: 'rawMaterial.sku', width: 14 },
                { header: 'Quantity', key: 'quantity', width: 10 },
                { header: 'Production Area', key: 'productionArea.name', width: 18 },
                { header: 'Issued By', key: '_issuedBy', width: 18 },
                { header: 'Date', key: '_date', width: 18 },
                { header: 'Status', key: 'statusId', width: 14 },
                { header: 'Notes', key: 'notes', width: 24 },
              ];
              const rows = issues.map((i: any) => ({ ...i, _issuedBy: i.issuedBy ? `${i.issuedBy.firstName} ${i.issuedBy.lastName}` : '-', _date: dayjs(i.issuedAt).format('DD MMM YYYY HH:mm') }));
              exportToExcel({ title: 'Material Issues Report', filename: 'material-issues', columns: cols, data: rows });
            }},
          ] }}>
            <Button icon={<DownloadOutlined />}>Export</Button>
          </Dropdown>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>
            Issue Material
          </Button>
        </Space>
      </div>
      <Table dataSource={issues} columns={columns} rowKey="id" loading={isLoading} />

      <Modal title="Issue Material" open={modalOpen} onOk={onIssue} onCancel={() => setModalOpen(false)} destroyOnClose width={500}>
        <Form form={form} layout="vertical">
          <Form.Item name="rawMaterialId" label="Material" rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="label" options={materials.map((m) => ({ label: `${m.sku} - ${m.name}`, value: m.id }))} />
          </Form.Item>
          <Form.Item name="productionAreaId" label="Production Area" rules={[{ required: true }]}>
            <Select options={areas.map((a) => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <InputNumber min={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MaterialIssuesPage;
