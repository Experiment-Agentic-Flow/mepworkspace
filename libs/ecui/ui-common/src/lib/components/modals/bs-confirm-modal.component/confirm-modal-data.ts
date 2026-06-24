import { BaseModalData } from "../base-modal-data";

export class ConfirmModalData extends BaseModalData {
  // May switch back to TI when it supports not firing editComplete when clicking out
  validatorKey: (logic: any) => boolean;
  validatorBlur: (logic: any) => boolean;
  inputLength: number;

  inputLabel: string;
  confirmText: string;

  cancelText: string;
}
