export enum AlertStatus {
  Error,
  Warning,
  Info,
  Success
}

export interface IAlert {
  title: string;
  message: string;
  type: AlertStatus;
  isDismissable?: boolean;
}