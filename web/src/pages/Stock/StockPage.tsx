import React, { useState } from 'react';
import { Table, Button, Modal, Form, Select, InputNumber, Input, DatePicker, Space, Typography, message, Tag, Dropdown } from 'antd';
import { PlusOutlined, DownloadOutlined } from '@ant-design/icons';
import { useStockItems, useStockSummary, useReceiveStock, useRawMaterials, useStorageLocations } from '../../hooks';
import type { StockSummaryItem } from '../../types';
import { exportToPDF, exportToExcel } from '../../lib/export';
import dayjs from 'dayjs';

const { Title } = Typography;

const StockPage: React.FC = () => {
  const { data: items = [], isLoading: itemsLoading } = useStockItems();
  const { data: summary = [], isLoading: summaryLoading } = useStockSummary();
  const { data: materials = [] } = useRawMaterials();
  const { data: locations = [] } = useStorageLocations();
  const receiveMutation = useReceiveStock();
  const [modalOpen, setModalOpen] = useState(false);
  const [view, setView] = useState<'items' | 'summary'>('summary');
  const [form] = Form.useForm();

  const loading = view === 'summary' ? summaryLoading : itemsLoading;

  const onReceive = async () => {
    const values = await form.validateFields();
    try {
      await receiveMutation.mutateAsync({
        ...values,
        expiryDate: values.expiryDate?.toISOString(),
      });
      message.success('Stock received');
      setModalOpen(false);
      form.resetFields();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed');
    }
  };

  const summaryColumns = [
    { title: 'SKU', dataIndex: 'sku', width: 120 },
    { title: 'Name', dataIndex: 'name', sorter: (a: StockSummaryItem, b: StockSummaryItem) => a.name.localeCompare(b.name) },
    { title: 'Type', dataIndex: 'type', render: (v: string) => <Tag>{v.replace('_', ' ')}</Tag> },
    { title: 'Total Stock', dataIndex: 'totalStock' },
    { title: 'Unit', dataIndex: 'unit', width: 80 },
    { title: 'Min Stock', dataIndex: 'minStock' },
    { title: 'Batches', dataIndex: 'batchCount', width: 80 },
    { title: 'Supplier', dataIndex: ['supplier', 'name'] },
    {
      title: 'Status',
      dataIndex: 'isLowStock',
      render: (v: boolean) => v ? <Tag color="red">LOW STOCK</Tag> : <Tag color="green">OK</Tag>,
    },
  ];

  const itemColumns = [
    { title: 'Material', dataIndex: ['rawMaterial', 'name'] },
    { title: 'SKU', dataIndex: ['rawMaterial', 'sku'], width: 120 },
    { title: 'Quantity', dataIndex: 'quantity' },
    { title: 'Unit', dataIndex: ['rawMaterial', 'unit'], width: 80 },
    { title: 'Batch', dataIndex: 'batchNumber' },
    { title: 'Location', dataIndex: ['storageLocation', 'name'] },
    {
      title: 'Expiry',
      dataIndex: 'expiryDate',
      render: (v: string) => v ? dayjs(v).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Received',
      dataIndex: 'receivedAt',
      render: (v: string) => dayjs(v).format('DD MMM YYYY'),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3}>Stock</Title>
        <Space>
          <Button type={view === 'summary' ? 'primary' : 'default'} onClick={() => setView('summary')}>Summary</Button>
          <Button type={view === 'items' ? 'primary' : 'default'} onClick={() => setView('items')}>All Items</Button>
          <Dropdown menu={{ items: [
            { key: 'pdf', label: 'Export PDF', onClick: () => {
              if (view === 'summary') {
                exportToPDF({ title: 'Stock Summary', filename: 'stock-summary', columns: [
                  { header: 'SKU', key: 'sku', width: 14 },
                  { header: 'Name', key: 'name', width: 22 },
                  { header: 'Type', key: 'type', width: 14 },
                  { header: 'Total Stock', key: 'totalStock', width: 12 },
                  { header: 'Unit', key: 'unit', width: 8 },
                  { header: 'Min Stock', key: 'minStock', width: 12 },
                  { header: 'Supplier', key: 'supplier.name', width: 18 },
                ], data: summary });
              } else {
                exportToPDF({ title: 'Stock Items', filename: 'stock-items', columns: [
                  { header: 'Material', key: 'rawMaterial.name', width: 20 },
                  { header: 'SKU', key: 'rawMaterial.sku', width: 14 },
                  { header: 'Quantity', key: 'quantity', width: 12 },
                  { header: 'Batch', key: 'batchNumber', width: 14 },
                  { header: 'Location', key: 'storageLocation.name', width: 18 },
                  { header: 'Expiry', key: '_expiry', width: 14 },
                ], data: items.map((i: any) => ({ ...i, _expiry: i.expiryDate ? dayjs(i.expiryDate).format('DD MMM YYYY') : '-' })) });
              }
            }},
            { key: 'excel', label: 'Export Excel', onClick: () => {
              if (view === 'summary') {
                exportToExcel({ title: 'Stock Summary', filename: 'stock-summary', columns: [
                  { header: 'SKU', key: 'sku', width: 14 },
                  { header: 'Name', key: 'name', width: 22 },
                  { header: 'Type', key: 'type', width: 14 },
                  { header: 'Total Stock', key: 'totalStock', width: 12 },
                  { header: 'Unit', key: 'unit', width: 8 },
                  { header: 'Min Stock', key: 'minStock', width: 12 },
                  { header: 'Supplier', key: 'supplier.name', width: 18 },
                ], data: summary });
              } else {
                exportToExcel({ title: 'Stock Items', filename: 'stock-items', columns: [
                  { header: 'Material', key: 'rawMaterial.name', width: 20 },
                  { header: 'SKU', key: 'rawMaterial.sku', width: 14 },
                  { header: 'Quantity', key: 'quantity', width: 12 },
                  { header: 'Batch', key: 'batchNumber', width: 14 },
                  { header: 'Location', key: 'storageLocation.name', width: 18 },
                  { header: 'Expiry', key: '_expiry', width: 14 },
                ], data: items.map((i: any) => ({ ...i, _expiry: i.expiryDate ? dayjs(i.expiryDate).format('DD MMM YYYY') : '-' })) });
              }
            }},
          ] }}>
            <Button icon={<DownloadOutlined />}>Export</Button>
          </Dropdown>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>
            Receive Stock
          </Button>
        </Space>
      </div>

      {view === 'summary' ? (
        <Table dataSource={summary} columns={summaryColumns} rowKey="id" loading={loading} />
      ) : (
        <Table dataSource={items} columns={itemColumns} rowKey="id" loading={loading} />
      )}

      <Modal title="Receive Stock" open={modalOpen} onOk={onReceive} onCancel={() => setModalOpen(false)} destroyOnClose width={500}>
        <Form form={form} layout="vertical">
          <Form.Item name="rawMaterialId" label="Material" rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="label" options={materials.map((m) => ({ label: `${m.sku} - ${m.name}`, value: m.id }))} />
          </Form.Item>
          <Form.Item name="storageLocationId" label="Storage Location" rules={[{ required: true }]}>
            <Select options={locations.map((l) => ({ label: l.name, value: l.id }))} />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <InputNumber min={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="batchNumber" label="Batch Number">
            <Input />
          </Form.Item>
          <Form.Item name="expiryDate" label="Expiry Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StockPage;
