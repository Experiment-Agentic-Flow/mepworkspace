import {
  createDialogOptions,
  defaultCancelWarningConfirmationDialog,
  defaultDeleteConfirmationDialog,
  defaultDiscardChangesConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
  defaultDeleteMultipleItemsConfirmationDialog,
} from './dialog-options';

describe('MEPDialogOptions', () => {
  it('should provide default configuration for dialog options', () => {
    const item = createDialogOptions();

    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('auto');
  });

  it('should provide default configuration for delete confirmation dialog', () => {
    const item = defaultDeleteConfirmationDialog;

    expect(item.title).toEqual('permanentlyDeleteItem');
    expect(item.message).toBeNull();
    expect(item.primaryButtonText).toEqual('yesDelete');
    expect(item.secondaryButtonText).toEqual('cancelButton');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('auto');
  });

  it('should provide default configuration for quit editing confirmation dialog', () => {
    const item = defaultQuitEditingConfirmationDialog;

    expect(item.title).toEqual('quitEdit');
    expect(item.message).toEqual('warningQuit');
    expect(item.primaryButtonText).toEqual('yesQuit');
    expect(item.secondaryButtonText).toEqual('keepEditing');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('auto');
  });

  it('should provide default configuration for quit creating confirmation dialog', () => {
    const item = defaultQuitCreatingConfirmationDialog;

    expect(item.title).toEqual('quitCreate');
    expect(item.message).toEqual('warningQuit');
    expect(item.primaryButtonText).toEqual('yesQuit');
    expect(item.secondaryButtonText).toEqual('keepCreating');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('auto');
  });

  it('should provide default configuration for cancel warning confirmation dialog', () => {
    const item = defaultCancelWarningConfirmationDialog;

    expect(item.title).toEqual('confirmation');
    expect(item.message).toEqual('cancelWarningMessage');
    expect(item.primaryButtonText).toEqual('yesCancel');
    expect(item.secondaryButtonText).toEqual('no');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('auto');
  });

  it('should provide default configuration for discard changes dialog', () => {
    const item = defaultDiscardChangesConfirmationDialog;

    expect(item.title).toEqual('discardChangesTitle');
    expect(item.message).toEqual('discardChangesMessage');
    expect(item.primaryButtonText).toEqual('discardButton');
    expect(item.secondaryButtonText).toEqual('cancelButton');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('350px');
  });

  it('should provide default configuration for delete multiple items confirmation dialog', () => {
    const item = defaultDeleteMultipleItemsConfirmationDialog;

    expect(item.title).toEqual('permanentlyDeleteMultipleItems');
    expect(item.message).toEqual('warningDeleteMultipleItems');
    expect(item.primaryButtonText).toEqual('yesDelete');
    expect(item.secondaryButtonText).toEqual('cancelButton');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('480px');
    expect(item.wrapperClass).toEqual('delete-items-dialog');
  });
});
