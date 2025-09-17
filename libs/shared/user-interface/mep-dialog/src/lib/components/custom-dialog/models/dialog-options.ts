import { cloneDeep } from 'lodash';

export interface MEPDialogOptions {
  title?: string;
  message?: string;
  icon?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  isCloseDisabled?: boolean;
  dialogHeight: string;
  dialogMinHeight: string;
  dialogWidth: string;
  useInnerHTML?: boolean;
  wrapperClass?: string;
}

export const defaultDialogOptions: MEPDialogOptions = {
  isCloseDisabled: false,
  dialogHeight: 'auto',
  dialogMinHeight: '120px',
  dialogWidth: 'auto',
};

export const createDialogOptions = (item?: Partial<MEPDialogOptions>): MEPDialogOptions => {
  const newDefaultDialogOptions = cloneDeep(defaultDialogOptions);
  return { ...newDefaultDialogOptions, ...item };
};

export const defaultDeleteMultipleItemsConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'permanentlyDeleteMultipleItems',
  message: "warningDeleteMultipleItems",
  primaryButtonText: 'yesDelete',
  secondaryButtonText: 'cancelButton',
  dialogWidth: "480px",
  wrapperClass: 'delete-items-dialog',
});

export const defaultDeleteConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'permanentlyDeleteItem',
  message: null,
  primaryButtonText: 'yesDelete',
  secondaryButtonText: 'cancelButton',
});

export const defaultQuitEditingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitEdit',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepEditing',
});

export const defaultQuitCreatingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitCreate',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepCreating',
});

export const defaultCancelWarningConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'confirmation',
  message: 'cancelWarningMessage',
  primaryButtonText: 'yesCancel',
  secondaryButtonText: 'no',
});

export const defaultDiscardChangesConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'discardChangesTitle',
  message: 'discardChangesMessage',
  primaryButtonText: 'discardButton',
  secondaryButtonText: 'cancelButton',
  dialogWidth: '350px',
});
