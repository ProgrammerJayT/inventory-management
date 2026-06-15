import React, { useState } from 'react';
import { Card, DatePicker, Button, Table, Row, Col, Statistic, Typography, Tag, Spin, message, Dropdown } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { useReconciliationReport } from '../../hooks';
import type { MovementType } from '../../types';
import { exportToPDF, exportToExcel } from '../../lib/export';
import dayjs, { type Dayjs } from 'dayjs';

const { Title } = Typography;
const { RangePicker } = DatePicker;

const movementColor: Record<string, string> = {
  RECEIVED: 'green',
  ISSUED: 'blue',
  ADJUSTED: 'orange',
  RETURNED: 'purple',
  TRANSFERRED: 'cyan',
};

const ReconciliationPage: React.FC = () => {
  const [dates, setDates] = useState<[Dayjs, Dayjs] | null>(null);
  const [submitted, setSubmitted] = useState<{ start: string; end: string } | null>(null);

  const { data: report = null, isLoading: loading } = useReconciliationReport(
    submitted?.start ?? '',
    submitted?.end ?? '',
  );

  const loadReport = () => {
    if (!dates) {
      message.warning('Please select a date range');
      return;
    }
    setSubmitted({
      start: dates[0].format('YYYY-MM-DD'),
      end: dates[1].format('YYYY-MM-DD'),
    });
  };

  const movementColumns = [
    {
      title: 'Type',
      dataIndex: 'movementType',
      render: (v: MovementType) => <Tag color={movementColor[v] || 'default'}>{v}</Tag>,
    },
    { title: 'Quantity', dataIndex: 'quantity' },
    { title: 'Notes', dataIndex: 'notes', ellipsis: true },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      render: (v: string) => dayjs(v).format('DD MMM YYYY HH:mm'),
    },
  ];

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>Reconciliation</Title>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <RangePicker
            onChange={(vals) => setDates(vals as [Dayjs, Dayjs] | null)}
            style={{ width: 300 }}
          />
          <Button type="primary" onClick={loadReport} loading={loading}>
            Generate Report
          </Button>
          {report && (
            <Dropdown menu={{ items: [
              { key: 'pdf', label: 'Export PDF', onClick: () => {
                const cols = [
                  { header: 'Type', key: 'movementTypeId', width: 14 },
                  { header: 'Quantity', key: 'quantity', width: 12 },
                  { header: 'Notes', key: 'notes', width: 30 },
                  { header: 'Date', key: '_date', width: 20 },
                ];
                const rows = (report.movements || []).map((m: any) => ({ ...m, _date: dayjs(m.createdAt).format('DD MMM YYYY HH:mm') }));
                exportToPDF({ title: 'Reconciliation Report', filename: `reconciliation-${submitted?.start}-${submitted?.end}`, subtitle: `Period: ${submitted?.start} to ${submitted?.end}`, columns: cols, data: rows });
              }},
              { key: 'excel', label: 'Export Excel', onClick: () => {
                const cols = [
                  { header: 'Type', key: 'movementTypeId', width: 14 },
                  { header: 'Quantity', key: 'quantity', width: 12 },
                  { header: 'Notes', key: 'notes', width: 30 },
                  { header: 'Date', key: '_date', width: 20 },
                ];
                const rows = (report.movements || []).map((m: any) => ({ ...m, _date: dayjs(m.createdAt).format('DD MMM YYYY HH:mm') }));
                exportToExcel({ title: 'Reconciliation Report', filename: `reconciliation-${submitted?.start}-${submitted?.end}`, subtitle: `Period: ${submitted?.start} to ${submitted?.end}`, columns: cols, data: rows });
              }},
            ] }}>
              <Button icon={<DownloadOutlined />}>Export</Button>
            </Dropdown>
          )}
        </div>
      </Card>

      {loading && <div style={{ textAlign: 'center', padding: 60 }}><Spin size="large" /></div>}

      {report && !loading && (
        <>
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={12} md={6}>
              <Card><Statistic title="Total Received" value={report.summary.totalReceived} valueStyle={{ color: '#3f8600' }} /></Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card><Statistic title="Total Issued" value={report.summary.totalIssued} valueStyle={{ color: '#1677ff' }} /></Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card><Statistic title="Adjustments" value={report.summary.totalAdjustments} valueStyle={{ color: '#faad14' }} /></Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Net Change"
                  value={report.summary.netChange}
                  valueStyle={{ color: report.summary.netChange >= 0 ? '#3f8600' : '#cf1322' }}
                  prefix={report.summary.netChange >= 0 ? '+' : ''}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Card title="Movement History">
                <Table dataSource={report.movements} columns={movementColumns} rowKey="id" size="small" pagination={{ pageSize: 10 }} />
              </Card>
            </Col>
            <Col xs={24} lg={8}>
              <Card title={`Discrepancies (${report.discrepancies.length})`}>
                {report.discrepancies.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#999', padding: 24 }}>No discrepancies found</div>
                ) : (
                  <Table
                    dataSource={report.discrepancies}
                    rowKey="id"
                    size="small"
                    pagination={false}
                    columns={[
                      { title: 'Material', dataIndex: ['rawMaterial', 'name'] },
                      { title: 'Previous', dataIndex: 'previousQuantity' },
                      { title: 'New', dataIndex: 'newQuantity' },
                      { title: 'Reason', dataIndex: 'reason', render: (v: string) => <Tag>{v}</Tag> },
                    ]}
                  />
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default ReconciliationPage;
