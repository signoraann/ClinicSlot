import { Alert, Button } from 'antd';
import { ApiError } from '@/api/client';

interface Props {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorAlert({ error, onRetry }: Props) {
  const message =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Не удалось загрузить данные';

  return (
    <Alert
      type="error"
      showIcon
      message="Ошибка"
      description={message}
      action={
        onRetry ? (
          <Button size="small" onClick={onRetry}>
            Повторить
          </Button>
        ) : undefined
      }
    />
  );
}
