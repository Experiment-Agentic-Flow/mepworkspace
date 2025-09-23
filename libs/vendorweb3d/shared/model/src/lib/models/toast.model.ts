import { LinkMessage } from '../enums/toast/toast.enum';

export interface ToastConfig {
  mode: string;
  message: string;
  width: string;
  linkMessage?: LinkMessage;
  filesCount?: number;
  itemLengthDiff?: number;
  icon?: string;
  altText?: string;
}
