import cloneDeep from 'lodash/cloneDeep';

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
}

export const defaultDialogOptions: MEPDialogOptions = {
  isCloseDisabled: false,
  dialogHeight: 'auto',
  dialogMinHeight: '120px',
  dialogWidth: 'auto',
  useInnerHTML :false,
};

export const createDialogOptions = (item?: Partial<MEPDialogOptions>): MEPDialogOptions => {
  const newDefaultDialogOptions = cloneDeep(defaultDialogOptions);
  return { ...newDefaultDialogOptions, ...item };
};

export const defaultDeleteConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'permanentlyDeleteItem',
  message: null,
  primaryButtonText: 'yesDelete',
  secondaryButtonText: 'cancelButton',
  useInnerHTML :false,
});

export const defaultQuitEditingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitEdit',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepEditing',
  useInnerHTML :false,
});

export const defaultQuitCreatingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitCreate',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepCreating',
  useInnerHTML :false,
});

export const defaultCancelWarningConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'confirmation',
  message: 'cancelWarningMessage',
  primaryButtonText: 'yesCancel',
  secondaryButtonText: 'no',
  useInnerHTML :false,
});
