import React, { useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Typography, Spin, List } from 'antd';
import {
  InboxOutlined,
  ShopOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  SendOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { socketService } from '../../services';
import { useDashboardOverview } from '../../hooks';
import { queryKeys } from '../../lib/query-keys';
import type { MovementType } from '../../types';
import dayjs from 'dayjs';

const { Title } = Typography;

const movementColor: Record<string, string> = {
  RECEIVED: 'green',
  ISSUED: 'blue',
  ADJUSTED: 'orange',
  RETURNED: 'purple',
  TRANSFERRED: 'cyan',
};

const DashboardPage: React.FC = () => {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useDashboardOverview();

  useEffect(() => {
    socketService.connect();
    const refresh = () => { qc.invalidateQueries({ queryKey: queryKeys.dashboard.overview() }); };
    socketService.on('dashboard:update', refresh);
    socketService.on('stock:received', refresh);
    socketService.on('stock:issued', refresh);
    return () => {
      socketService.off('dashboard:update', refresh);
      socketService.off('stock:received', refresh);
      socketService.off('stock:issued', refresh);
    };
  }, [qc]);

  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>;
  }

  if (isError || !data) {
    return <div>Failed to load dashboard data.</div>;
  }

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>Dashboard</Title>

      {/* KPI Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Total Materials" value={data.counts.totalMaterials} prefix={<InboxOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Suppliers" value={data.counts.totalSuppliers} prefix={<ShopOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Storage Locations" value={data.counts.totalLocations} prefix={<EnvironmentOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Pending Issues" value={data.counts.pendingIssues} prefix={<SendOutlined />} />
          </Card>
        </Col>
      </Row>

      {/* Alert Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Low Stock Alerts"
              value={data.lowStockCount}
              prefix={<WarningOutlined />}
              valueStyle={{ color: data.lowStockCount > 0 ? '#cf1322' : '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Expiring Soon (30 days)"
              value={data.expiringCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: data.expiringCount > 0 ? '#faad14' : '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Low Stock Items */}
        <Col xs={24} lg={12}>
          <Card title="Low Stock Items" style={{ height: '100%' }}>
            {data.lowStockItems.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#999', padding: 24 }}>All stock levels are OK</div>
            ) : (
              <List
                size="small"
                dataSource={data.lowStockItems}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={`${item.name} (${item.sku})`}
                      description={`Current: ${item.currentStock} ${item.unit} / Min: ${item.minStock} ${item.unit}`}
                    />
                    <Tag color="red">LOW</Tag>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        {/* Recent Movements */}
        <Col xs={24} lg={12}>
          <Card title="Recent Movements">
            <Table
              size="small"
              dataSource={data.recentMovements}
              rowKey="id"
              pagination={false}
              columns={[
                {
                  title: 'Type',
                  dataIndex: 'movementType',
                  render: (type: MovementType) => (
                    <Tag color={movementColor[type] || 'default'}>{type}</Tag>
                  ),
                },
                { title: 'Qty', dataIndex: 'quantity', width: 80 },
                { title: 'Notes', dataIndex: 'notes', ellipsis: true },
                {
                  title: 'Date',
                  dataIndex: 'createdAt',
                  width: 140,
                  render: (d: string) => dayjs(d).format('DD MMM HH:mm'),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
