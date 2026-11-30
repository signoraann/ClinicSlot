import { useEffect, useState } from 'react';
import { Button, DatePicker, Form, Select, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { doctorsApi, referencesApi } from '@/api';
import type { PeriodFilter } from '@/types';
import { periodToRange } from '@/utils/dates';

const { RangePicker } = DatePicker;

interface Props {
  value: PeriodFilter;
  onChange: (next: PeriodFilter) => void;
  showSpecialty?: boolean;
  showDoctor?: boolean;
  showService?: boolean;
}

export function AnalyticsFilters({
  value,
  onChange,
  showSpecialty = true,
  showDoctor = false,
  showService = false,
}: Props) {
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  const specialtiesQuery = useQuery({
    queryKey: ['specialties', 'active'],
    queryFn: () => referencesApi.listSpecialties({ activeOnly: true }),
    enabled: showSpecialty,
  });

  const doctorsQuery = useQuery({
    queryKey: ['doctors', 'filter', local.specialtyId],
    queryFn: () =>
      doctorsApi.listDoctorCatalog(local.specialtyId),
    enabled: showDoctor,
  });

  const servicesQuery = useQuery({
    queryKey: ['services', 'filter', local.specialtyId],
    queryFn: () =>
      referencesApi.listServices({
        activeOnly: true,
        specialtyId: local.specialtyId,
      }),
    enabled: showService,
  });

  return (
    <div className="filters-bar">
      <Form layout="inline" style={{ rowGap: 12, width: '100%' }}>
        <Form.Item label="Период">
          <RangePicker
            allowClear={false}
            format="DD.MM.YYYY"
            value={periodToRange(local)}
            onChange={(range) => {
              if (!range?.[0] || !range[1]) return;
              setLocal((prev) => ({
                ...prev,
                dateFrom: range[0]!.format('YYYY-MM-DD'),
                dateTo: range[1]!.format('YYYY-MM-DD'),
              }));
            }}
            presets={[
              { label: '7 дней', value: [dayjs().subtract(6, 'day'), dayjs()] },
              { label: '28 дней', value: [dayjs().subtract(27, 'day'), dayjs()] },
              { label: '90 дней', value: [dayjs().subtract(89, 'day'), dayjs()] },
            ]}
          />
        </Form.Item>
        {showSpecialty && (
          <Form.Item label="Специальность">
            <Select
              allowClear
              placeholder="Все"
              style={{ minWidth: 200 }}
              options={(specialtiesQuery.data || []).map((s) => ({
                value: s.id,
                label: s.name,
              }))}
              value={local.specialtyId}
              onChange={(specialtyId) =>
                setLocal((prev) => ({
                  ...prev,
                  specialtyId,
                  doctorId: undefined,
                  serviceId: undefined,
                }))
              }
            />
          </Form.Item>
        )}
        {showDoctor && (
          <Form.Item label="Врач">
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Все"
              style={{ minWidth: 220 }}
              options={(doctorsQuery.data || []).map((d) => ({
                value: d.id,
                label: `${d.lastName} ${d.firstName}`,
              }))}
              value={local.doctorId}
              onChange={(doctorId) => setLocal((prev) => ({ ...prev, doctorId }))}
            />
          </Form.Item>
        )}
        {showService && (
          <Form.Item label="Услуга">
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Все"
              style={{ minWidth: 220 }}
              options={(servicesQuery.data || []).map((s) => ({
                value: s.id,
                label: s.name,
              }))}
              value={local.serviceId}
              onChange={(serviceId) => setLocal((prev) => ({ ...prev, serviceId }))}
            />
          </Form.Item>
        )}
        <Form.Item>
          <Space>
            <Button type="primary" onClick={() => onChange(local)}>
              Применить
            </Button>
            <Button
              onClick={() => {
                const reset = {
                  dateFrom: local.dateFrom,
                  dateTo: local.dateTo,
                };
                setLocal(reset);
                onChange(reset);
              }}
            >
              Сбросить фильтры
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
}
