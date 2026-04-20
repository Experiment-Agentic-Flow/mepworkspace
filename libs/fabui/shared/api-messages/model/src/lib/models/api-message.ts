export type ApiMessageKind = 'error' | 'warning' | 'info' | 'success';
export type ApiMessageDelivery = 'toast' | 'modal' | 'alert' | 'none';

export interface ApiMessageOptions {
  delivery?: ApiMessageDelivery;
  requireConfirmation?: boolean;
  confirmText?: string;
  cancelText?: string;
  toastDurationMs?: number;
  context?: string;
  dedupeKey?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface ApiMessage {
  id: string;
  kind: ApiMessageKind;
  title?: string;
  message: string;
  details?: Record<string, string[]>;
  context?: string;
  options?: ApiMessageOptions;
  createdAt: number;
  source?: 'http' | 'app';
  statusCode?: number;
  raw?: unknown;
}

export interface ValidationProblemDetails {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  errors?: Record<string, string[]> | null;
}
