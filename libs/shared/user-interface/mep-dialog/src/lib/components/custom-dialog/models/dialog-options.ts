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
  closeButtonTooltipText?: string;
}

export const defaultDialogOptions: MEPDialogOptions = {
  isCloseDisabled: false,
  dialogHeight: 'auto',
  dialogMinHeight: '120px',
  dialogWidth: '307px',
};

export const createDialogOptions = (item?: Partial<MEPDialogOptions>): MEPDialogOptions => {
  const newDefaultDialogOptions = cloneDeep(defaultDialogOptions);
  return { ...newDefaultDialogOptions, ...item };
};

export const defaultOkConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: null,
  message: null,
  primaryButtonText: 'ok',
  secondaryButtonText: null,
  closeButtonTooltipText: null
});

export const defaultDeleteConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'permanentlyDeleteItem',
  message: null,
  primaryButtonText: 'yesDelete',
  secondaryButtonText: 'cancelButton',
  closeButtonTooltipText: 'Close'
});

export const defaultQuitEditingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitEdit',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepEditing',
  dialogHeight: '162px',
  dialogMinHeight: '162px',
  closeButtonTooltipText: 'Close'
});

export const defaultQuitCreatingConfirmationDialog: MEPDialogOptions = createDialogOptions({
  title: 'quitCreate',
  message: 'warningQuit',
  primaryButtonText: 'yesQuit',
  secondaryButtonText: 'keepCreating',
  dialogHeight: '162px',
  dialogMinHeight: '162px',
  closeButtonTooltipText: 'Close'
});
