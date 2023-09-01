import cloneDeep from 'lodash/cloneDeep';

export interface MEPDialogOptions {
  title?: string;
  message?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  isCloseDisabled?: boolean;
  dialogHeight: string;
  dialogMinHeight: string;
  dialogWidth: string;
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

export const defaultDeleteConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'permanentlyDeleteItem',
  message: null,
  primaryButtonText: 'yesDelete',
  secondaryButtonText: 'cancelButton',
});

export const importConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'Import',
  message: null,
  primaryButtonText: 'Import',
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
