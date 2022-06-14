export interface SnackbarConfig {
  id: string;
  content: string;
  type: string;
  icon: string;
  okBtn: ButtonConfig,
  cancelBtn: ButtonConfig
}

export interface ButtonConfig {
  type: string;
  text: string;
}