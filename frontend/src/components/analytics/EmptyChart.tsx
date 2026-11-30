import { Empty } from 'antd';

interface Props {
  description?: string;
}

export function EmptyChart({ description = 'Нет данных за выбранный период' }: Props) {
  return (
    <div style={{ height: '100%', display: 'grid', placeItems: 'center' }}>
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description} />
    </div>
  );
}
