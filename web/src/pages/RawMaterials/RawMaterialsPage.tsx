import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Space, Typography, message, Tag, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useRawMaterials, useCreateRawMaterial, useUpdateRawMaterial, useDeleteRawMaterial, useSuppliers } from '../../hooks';
import type { RawMaterial } from '../../types';
import { MATERIAL_TYPES, UNITS_OF_MEASURE } from '../../types';

const { Title } = Typography;

const RawMaterialsPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RawMaterial | null>(null);
  const [search, setSearch] = useState('');
  const [form] = Form.useForm();

  const { data: materials = [], isLoading } = useRawMaterials({ search: search || undefined });
  const { data: suppliers = [] } = useSuppliers();
  const createMutation = useCreateRawMaterial();
  const updateMutation = useUpdateRawMaterial();
  const deleteMutation = useDeleteRawMaterial();

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (r: RawMaterial) => {
    setEditing(r);
    form.setFieldsValue(r);
    setModalOpen(true);
  };

  const onSave = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, data: values });
        message.success('Material updated');
      } else {
        await createMutation.mutateAsync(values);
        message.success('Material created');
      }
      setModalOpen(false);
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      message.success('Material deactivated');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    { title: 'Name', dataIndex: 'name', sorter: (a: RawMaterial, b: RawMaterial) => a.name.localeCompare(b.name) },
    { title: 'Type', dataIndex: 'typeId', render: (v: string) => <Tag>{v.replace('_', ' ')}</Tag> },
    { title: 'Unit', dataIndex: 'unitId', width: 80 },
    { title: 'Min Stock', dataIndex: 'minStock', width: 100 },
    { title: 'Supplier', dataIndex: ['supplier', 'name'] },
    {
      title: 'Actions',
      width: 100,
      render: (_: any, record: RawMaterial) => (
        <Space>
          <Button icon={<EditOutlined />} size="small" onClick={() => openEdit(record)} />
          <Popconfirm title="Deactivate?" onConfirm={() => onDelete(record.id)}>
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3}>Raw Materials</Title>
        <Space>
          <Input
            placeholder="Search materials..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{ width: 250 }}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Material</Button>
        </Space>
      </div>
      <Table dataSource={materials} columns={columns} rowKey="id" loading={isLoading} />

      <Modal
        title={editing ? 'Edit Material' : 'Add Material'}
        open={modalOpen}
        onOk={onSave}
        onCancel={() => setModalOpen(false)}
        destroyOnClose
        width={600}
      >
        <Form form={form} layout="vertical">
          {!editing && (
            <Form.Item name="sku" label="SKU" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          )}
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="typeId" label="Type" rules={[{ required: true }]}>
            <Select options={MATERIAL_TYPES.map((v) => ({ label: v.replace('_', ' '), value: v }))} />
          </Form.Item>
          <Form.Item name="unitId" label="Unit of Measure" rules={[{ required: true }]}>
            <Select options={UNITS_OF_MEASURE.map((v) => ({ label: v, value: v }))} />
          </Form.Item>
          <Form.Item name="minStock" label="Minimum Stock Level">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="supplierId" label="Supplier" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={suppliers.map((s) => ({ label: s.name, value: s.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RawMaterialsPage;
