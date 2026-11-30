import { useState } from 'react';
import { Button, Card, Select, Space, Table, message } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { reportsApi } from '@/api';
import { ApiError } from '@/api/client';
import { AnalyticsFilters } from '@/components/analytics/AnalyticsFilters';
import { PageHeader } from '@/components/PageHeader';
import type { PeriodFilter, ReportResult, ReportType } from '@/types';
import { defaultPeriod } from '@/utils/dates';
import { downloadBlob } from '@/utils/format';

const REPORT_OPTIONS: Array<{ value: ReportType; label: string; description: string }> = [
  {
    value: 'APPOINTMENTS',
    label: 'Записи за период',
    description: 'Табличный отчёт по записям с статусами и услугами.',
  },
  {
    value: 'DOCTOR_LOAD',
    label: 'Загрузка врачей',
    description: 'Сводка занятости слотов по врачам (Strategy).',
  },
  {
    value: 'SERVICES',
    label: 'Услуги',
    description: 'Востребованность услуг за период (Strategy).',
  },
];

const HEADER_TITLES: Record<string, string> = {
  id: 'ID',
  patient: 'Пациент',
  doctor: 'Врач',
  service: 'Услуга',
  status: 'Статус',
  startAt: 'Начало',
  channel: 'Канал',
  createdAt: 'Создана',
  load: 'Загрузка',
  occupied: 'Занято',
  available: 'Доступно',
  free: 'Свободно',
  count: 'Кол-во',
  specialty: 'Специальность',
};

export function ReportsPage() {
  const [type, setType] = useState<ReportType>('APPOINTMENTS');
  const [filter, setFilter] = useState<PeriodFilter>(defaultPeriod());
  const [result, setResult] = useState<ReportResult | null>(null);

  const generate = useMutation({
    mutationFn: () => reportsApi.generateReport(type, filter),
    onSuccess: (data) => {
      setResult(data);
      message.success('Отчёт сформирован');
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Не удалось сформировать отчёт'),
  });

  const csv = useMutation({
    mutationFn: () => reportsApi.downloadReportCsv(type, filter),
    onSuccess: (blob) => {
      downloadBlob(blob, `${type.toLowerCase()}.csv`);
      message.success('CSV скачан');
    },
    onError: (err: unknown) =>
      message.error(err instanceof ApiError ? err.message : 'Не удалось скачать CSV'),
  });

  const selected = REPORT_OPTIONS.find((o) => o.value === type);
  const headers = result?.headers || [];

  return (
    <div className="page-shell">
      <PageHeader
        title="Отчёты"
        description="Три табличных отчёта через Strategy API: просмотр, CSV и печать."
        extra={
          <Space className="no-print" wrap>
            <Button type="primary" loading={generate.isPending} onClick={() => generate.mutate()}>
              Сформировать
            </Button>
            <Button loading={csv.isPending} onClick={() => csv.mutate()}>
              Скачать CSV
            </Button>
            <Button onClick={() => window.print()}>Печать</Button>
          </Space>
        }
      />

      <div className="page-card no-print">
        <Space direction="vertical" style={{ width: '100%' }}>
          <Select
            style={{ minWidth: 280 }}
            value={type}
            options={REPORT_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
            onChange={(v) => {
              setType(v);
              setResult(null);
            }}
          />
          {selected && (
            <div style={{ color: 'var(--cs-text-secondary)' }}>{selected.description}</div>
          )}
        </Space>
      </div>

      <div className="no-print">
        <AnalyticsFilters
          value={filter}
          onChange={setFilter}
          showSpecialty={false}
          showDoctor={false}
        />
      </div>

      <Card className="print-area" title={selected?.label}>
        <div className="table-scroll">
          <Table
            size="small"
            loading={generate.isPending}
            rowKey={(_, index) => String(index)}
            dataSource={result?.rows || []}
            pagination={{ pageSize: 20, showSizeChanger: true }}
            locale={{ emptyText: 'Сформируйте отчёт, чтобы увидеть данные' }}
            scroll={{ x: true }}
            columns={headers.map((h) => ({
              title: HEADER_TITLES[h] || h,
              dataIndex: h,
              key: h,
              render: (v: unknown) => (v == null || v === '' ? '—' : String(v)),
            }))}
          />
        </div>
      </Card>
    </div>
  );
}
