import type { ReactNode } from 'react';
import { Card, Spin } from 'antd';
import { EmptyChart } from './EmptyChart';

interface Props {
  title: string;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
  height?: number;
}

export function ChartCard({
  title,
  loading,
  empty,
  emptyText,
  extra,
  children,
  className,
  height = 280,
}: Props) {
  return (
    <Card title={title} extra={extra} className={`cs-chart-card ${className || ''}`.trim()} size="small">
      <div style={{ height, width: '100%' }}>
        {loading ? (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>
            <Spin />
          </div>
        ) : empty ? (
          <EmptyChart description={emptyText} />
        ) : (
          children
        )}
      </div>
    </Card>
  );
}
