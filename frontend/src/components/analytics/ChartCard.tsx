import type { ReactNode } from 'react';
import { Spin } from 'antd';
import { EmptyChart } from './EmptyChart';

interface Props {
  title: string;
  subtitle?: string;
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
                            subtitle,
                            loading,
                            empty,
                            emptyText,
                            extra,
                            children,
                            className,
                            height = 280,
                          }: Props) {
  return (
      <figure className={`cs-figure ${className || ''}`.trim()}>
        <div className="cs-figure__head">
          <div>
            <h3 className="cs-figure__title">{title}</h3>
            {subtitle && <p className="cs-figure__sub">{subtitle}</p>}
          </div>
          {extra}
        </div>
        <div className="cs-figure__body" style={{ height }}>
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
      </figure>
  );
}
