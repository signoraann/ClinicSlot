import { Collapse, Typography } from 'antd';

interface Props {
  items: string[] | Array<{ title: string; text: string }>;
}

export function CalculationHint({ items }: Props) {
  const normalized = items.map((item) =>
    typeof item === 'string' ? { title: '', text: item } : item,
  );

  return (
    <Collapse
      size="small"
      items={[
        {
          key: 'how',
          label: 'Как рассчитывается',
          children: (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {normalized.map((item, index) => (
                <div key={`${item.title}-${index}`} className="hint-box">
                  {item.title ? (
                    <Typography.Text strong>{item.title}</Typography.Text>
                  ) : null}
                  <div>{item.text}</div>
                </div>
              ))}
            </div>
          ),
        },
      ]}
    />
  );
}
