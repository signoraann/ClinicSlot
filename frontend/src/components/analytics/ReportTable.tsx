import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface Props<T extends object> {
  columns: ColumnsType<T>;
  data: T[];
  loading?: boolean;
  rowKey: keyof T | ((row: T) => string);
  onRowClick?: (row: T) => void;
  pagination?: false | { pageSize?: number };
}

export function ReportTable<T extends object>({
  columns,
  data,
  loading,
  rowKey,
  onRowClick,
  pagination = { pageSize: 10 },
}: Props<T>) {
  return (
    <div className="table-scroll page-card" style={{ padding: 0 }}>
      <Table<T>
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={data}
        rowKey={rowKey as string | ((record: T) => string)}
        pagination={pagination === false ? false : { ...pagination, showSizeChanger: true }}
        onRow={
          onRowClick
            ? (record) => ({
                onClick: () => onRowClick(record),
                style: { cursor: 'pointer' },
              })
            : undefined
        }
        scroll={{ x: true }}
      />
    </div>
  );
}
