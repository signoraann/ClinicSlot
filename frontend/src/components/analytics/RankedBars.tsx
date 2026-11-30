import {
    Bar,
    BarChart,
    Cell,
    LabelList,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { chartPoints } from '@/utils/analytics';
import { formatNumber } from '@/utils/format';
import { chartTheme } from './chartTheme';

type Points = ReturnType<typeof chartPoints>;

interface Props {
    data: Points;
    name: string;
    unit?: string;
    /** leader: лидер выделен акцентом; average: выше/ниже среднего + пунктирная линия */
    mode?: 'leader' | 'average';
    maxValue?: number;
    labelWidth?: number;
}

export function rankedHeight(count: number): number {
    return Math.max(240, count * 34 + 16);
}

export function RankedBars({
                               data,
                               name,
                               unit = '',
                               mode = 'leader',
                               maxValue,
                               labelWidth = 150,
                           }: Props) {
    const { colors, axis, tooltip, barRadiusHorizontal } = chartTheme;
    const sorted = [...data].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    const average = sorted.length
        ? sorted.reduce((sum, p) => sum + (p.value ?? 0), 0) / sorted.length
        : 0;

    const fillFor = (value: number, index: number): string => {
        if (mode === 'average') return value >= average ? colors.primary : colors.tertiary;
        return index === 0 ? colors.accent : colors.primary;
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={sorted}
                layout="vertical"
                margin={{ top: 16, right: 44, left: 0, bottom: 0 }}
            >
                <XAxis type="number" hide domain={[0, maxValue ?? 'auto']} />
                <YAxis type="category" dataKey="label" width={labelWidth} {...axis} />
                <Tooltip {...tooltip} formatter={(v) => `${formatNumber(Number(v))}${unit}`} />
                <Bar dataKey="value" name={name} radius={barRadiusHorizontal} barSize={18}>
                    {sorted.map((p, i) => (
                        <Cell key={`rb-${i}`} fill={fillFor(p.value ?? 0, i)} />
                    ))}
                    <LabelList dataKey="value" position="right" fill={colors.axis} fontSize={12} />
                </Bar>
                {mode === 'average' && average > 0 && (
                    <ReferenceLine
                        x={average}
                        stroke={colors.accent}
                        strokeDasharray="4 3"
                        label={{ value: 'среднее', position: 'top', fill: colors.axis, fontSize: 11 }}
                    />
                )}
            </BarChart>
        </ResponsiveContainer>
    );
}
