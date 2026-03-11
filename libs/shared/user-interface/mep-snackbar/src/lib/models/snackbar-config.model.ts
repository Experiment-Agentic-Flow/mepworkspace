export interface SnackbarConfig {
  id: string;
  content: string;
  type: 'snack-info' | 'snack-success' | 'snack-warning';
  icon?: string;
  okBtnText?: string;
  onOk?: () => void;
  cancelBtnText?: string;
  onCancel?: () => void;
  showCloseBtn?: boolean;
}
