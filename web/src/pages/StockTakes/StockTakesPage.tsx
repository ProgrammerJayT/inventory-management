import React from 'react';
import { Table, Button, Typography, Tag, Space, message, Dropdown } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { useStockTakes, useCancelStockTake } from '../../hooks';
import { exportToPDF, exportToExcel } from '../../lib/export';
import dayjs from 'dayjs';

const { Title } = Typography;

interface StockTake {
  id: string;
  name: string;
  statusId: string;
  notes?: string;
  startedAt: string;
  completedAt?: string;
  conductedBy?: { id: string; firstName: string; lastName: string };
  _count?: { stockTakeItems: number };
}

const statusColor: Record<string, string> = {
  IN_PROGRESS: 'processing',
  COMPLETED: 'success',
  CANCELLED: 'default',
};

const StockTakesPage: React.FC = () => {
  const { data: stockTakes = [], isLoading } = useStockTakes();
  const cancelMutation = useCancelStockTake();

  const onCancel = async (id: string) => {
    try {
      await cancelMutation.mutateAsync(id);
      message.success('Stock take cancelled');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name' },
    {
      title: 'Status',
      dataIndex: 'statusId',
      render: (v: string) => <Tag color={statusColor[v] || 'default'}>{v.replace('_', ' ')}</Tag>,
    },
    {
      title: 'Items',
      dataIndex: ['_count', 'stockTakeItems'],
      render: (v: number) => v ?? 0,
    },
    {
      title: 'Conducted By',
      dataIndex: 'conductedBy',
      render: (u: any) => u ? `${u.firstName} ${u.lastName}` : '-',
    },
    {
      title: 'Started',
      dataIndex: 'startedAt',
      render: (v: string) => dayjs(v).format('DD MMM YYYY HH:mm'),
    },
    {
      title: 'Completed',
      dataIndex: 'completedAt',
      render: (v: string) => v ? dayjs(v).format('DD MMM YYYY HH:mm') : '-',
    },
    { title: 'Notes', dataIndex: 'notes', ellipsis: true },
    {
      title: 'Actions',
      render: (_: any, record: StockTake) => (
        <Space>
          {record.statusId === 'IN_PROGRESS' && (
            <Button size="small" danger onClick={() => onCancel(record.id)}>Cancel</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={3}>Stock Takes</Title>
        <Dropdown menu={{ items: [
          { key: 'pdf', label: 'Export PDF', onClick: () => {
            const cols = [
              { header: 'Name', key: 'name', width: 20 },
              { header: 'Status', key: 'statusId', width: 14 },
              { header: 'Items', key: '_items', width: 8 },
              { header: 'Conducted By', key: '_conductedBy', width: 18 },
              { header: 'Started', key: '_started', width: 18 },
              { header: 'Completed', key: '_completed', width: 18 },
              { header: 'Notes', key: 'notes', width: 24 },
            ];
            const rows = stockTakes.map((s: StockTake) => ({ ...s, _items: s._count?.stockTakeItems ?? 0, _conductedBy: s.conductedBy ? `${s.conductedBy.firstName} ${s.conductedBy.lastName}` : '-', _started: dayjs(s.startedAt).format('DD MMM YYYY HH:mm'), _completed: s.completedAt ? dayjs(s.completedAt).format('DD MMM YYYY HH:mm') : '-' }));
            exportToPDF({ title: 'Stock Takes Report', filename: 'stock-takes', columns: cols, data: rows });
          }},
          { key: 'excel', label: 'Export Excel', onClick: () => {
            const cols = [
              { header: 'Name', key: 'name', width: 20 },
              { header: 'Status', key: 'statusId', width: 14 },
              { header: 'Items', key: '_items', width: 8 },
              { header: 'Conducted By', key: '_conductedBy', width: 18 },
              { header: 'Started', key: '_started', width: 18 },
              { header: 'Completed', key: '_completed', width: 18 },
              { header: 'Notes', key: 'notes', width: 24 },
            ];
            const rows = stockTakes.map((s: StockTake) => ({ ...s, _items: s._count?.stockTakeItems ?? 0, _conductedBy: s.conductedBy ? `${s.conductedBy.firstName} ${s.conductedBy.lastName}` : '-', _started: dayjs(s.startedAt).format('DD MMM YYYY HH:mm'), _completed: s.completedAt ? dayjs(s.completedAt).format('DD MMM YYYY HH:mm') : '-' }));
            exportToExcel({ title: 'Stock Takes Report', filename: 'stock-takes', columns: cols, data: rows });
          }},
        ] }}>
          <Button icon={<DownloadOutlined />}>Export</Button>
        </Dropdown>
      </div>
      <Table dataSource={stockTakes} columns={columns} rowKey="id" loading={isLoading} />
    </div>
  );
};

export default StockTakesPage;
