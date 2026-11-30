import type { ReactNode } from 'react';
import { Typography } from 'antd';

interface Props {
  title: string;
  description?: string;
  extra?: ReactNode;
}

export function PageHeader({ title, description, extra }: Props) {
  return (
    <div className="page-header">
      <div>
        <Typography.Title level={3} className="page-header__title">
          {title}
        </Typography.Title>
        {description && (
          <Typography.Paragraph type="secondary" className="page-header__desc">
            {description}
          </Typography.Paragraph>
        )}
      </div>
      {extra}
    </div>
  );
}
