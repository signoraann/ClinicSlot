import { Card, Statistic, Typography } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import type { AnalyticsCard } from '@/types';
import { cardComparisonText, formatCardValue } from '@/utils/analytics';
import { colors } from '@/theme';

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
    <Card loading={loading} size="small" className="cs-metric-card" bordered>
      <Statistic
        title={card?.title || '—'}
        value={formatCardValue(card ?? undefined)}
        valueStyle={{ color: colors.text }}
      />
      {comparison && (
        <Typography.Text
          className={
            tone === 'up'
              ? 'cs-metric-compare cs-metric-compare--up'
              : tone === 'down'
                ? 'cs-metric-compare cs-metric-compare--down'
                : 'cs-metric-compare'
          }
        >
          {tone === 'up' && <ArrowUpOutlined style={{ marginRight: 4 }} />}
          {tone === 'down' && <ArrowDownOutlined style={{ marginRight: 4 }} />}
          {comparison}
        </Typography.Text>
      )}
    </Card>
  );
}
