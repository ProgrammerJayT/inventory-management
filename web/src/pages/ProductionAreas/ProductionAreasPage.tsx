import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Space, Typography, message, Tag, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useProductionAreas, useCreateProductionArea, useUpdateProductionArea, useDeleteProductionArea } from '../../hooks';
import type { ProductionArea } from '../../types';

const { Title } = Typography;

const ProductionAreasPage: React.FC = () => {
  const { data: areas = [], isLoading } = useProductionAreas();
  const createMutation = useCreateProductionArea();
  const updateMutation = useUpdateProductionArea();
  const deleteMutation = useDeleteProductionArea();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductionArea | null>(null);
  const [form] = Form.useForm();

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (r: ProductionArea) => { setEditing(r); form.setFieldsValue(r); setModalOpen(true); };

  const onSave = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, data: values });
        message.success('Area updated');
      } else {
        await createMutation.mutateAsync(values);
        message.success('Area created');
      }
      setModalOpen(false);
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      message.success('Area deactivated');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', sorter: (a: ProductionArea, b: ProductionArea) => a.name.localeCompare(b.name) },
    { title: 'Description', dataIndex: 'description' },
    { title: 'Issues', dataIndex: ['_count', 'materialIssues'], render: (v: number) => v ?? 0 },
    {
      title: 'Status',
      dataIndex: 'isActive',
      render: (v: boolean) => <Tag color={v ? 'green' : 'red'}>{v ? 'Active' : 'Inactive'}</Tag>,
    },
    {
      title: 'Actions',
      render: (_: any, record: ProductionArea) => (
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
        <Title level={3}>Production Areas</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Area</Button>
      </div>
      <Table dataSource={areas} columns={columns} rowKey="id" loading={isLoading} />

      <Modal
        title={editing ? 'Edit Area' : 'Add Area'}
        open={modalOpen}
        onOk={onSave}
        onCancel={() => setModalOpen(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductionAreasPage;
