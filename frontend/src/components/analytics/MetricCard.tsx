import { Skeleton } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import type { AnalyticsCard } from '@/types';
import { cardComparisonText, formatCardValue } from '@/utils/analytics';

interface Props {
  card?: AnalyticsCard | null;
  loading?: boolean;
}

function comparisonTone(card?: AnalyticsCard | null): 'up' | 'down' | null {
  const pct = card?.comparison?.percentChange;
  const abs = card?.comparison?.absoluteDiff;
  const value = pct ?? abs;
  if (value == null || value === 0) return null;
  return value > 0 ? 'up' : 'down';
}

export function MetricCard({ card, loading }: Props) {
  const comparison = cardComparisonText(card ?? undefined);
  const tone = comparisonTone(card);

  return (
      <div className="cs-kpi">
        <div className="cs-kpi__label">{card?.title || '—'}</div>
        {loading ? (
            <Skeleton.Input active size="small" className="cs-kpi__skeleton" />
        ) : (
            <div className="cs-kpi__value">{formatCardValue(card ?? undefined)}</div>
        )}
        {comparison && !loading && (
            <div className="cs-kpi__delta">
              {tone === 'up' && <ArrowUpOutlined />}
              {tone === 'down' && <ArrowDownOutlined />}
              <span>{comparison}</span>
            </div>
        )}
      </div>
  );
}
