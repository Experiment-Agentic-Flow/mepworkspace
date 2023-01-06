import {
  createDialogOptions,
  defaultDeleteConfirmationDialog,
  defaultOkConfirmationDialog,
  defaultQuitCreatingConfirmationDialog,
  defaultQuitEditingConfirmationDialog,
} from './dialog-options';

describe('MEPDialogOptions', () => {
  it('should provide default configuration for dialog options', () => {
    const item = createDialogOptions();

    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('307px');
  });

  it('should provide default configuration for ok confirmation dialog', () => {
    const item = defaultOkConfirmationDialog;

    expect(item.title).toBeNull();
    expect(item.message).toBeNull();
    expect(item.primaryButtonText).toEqual('ok');
    expect(item.secondaryButtonText).toBeNull();
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('auto');
    expect(item.dialogMinHeight).toEqual('120px');
    expect(item.dialogWidth).toEqual('307px');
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
    expect(item.dialogWidth).toEqual('307px');
  });

  it('should provide default configuration for quit editing confirmation dialog', () => {
    const item = defaultQuitEditingConfirmationDialog;

    expect(item.title).toEqual('quitEdit');
    expect(item.message).toEqual('warningQuit');
    expect(item.primaryButtonText).toEqual('yesQuit');
    expect(item.secondaryButtonText).toEqual('keepEditing');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('162px');
    expect(item.dialogMinHeight).toEqual('162px');
    expect(item.dialogWidth).toEqual('307px');
  });

  it('should provide default configuration for quit creating confirmation dialog', () => {
    const item = defaultQuitCreatingConfirmationDialog;

    expect(item.title).toEqual('quitCreate');
    expect(item.message).toEqual('warningQuit');
    expect(item.primaryButtonText).toEqual('yesQuit');
    expect(item.secondaryButtonText).toEqual('keepCreating');
    expect(item.isCloseDisabled).toBeFalsy();
    expect(item.dialogHeight).toEqual('162px');
    expect(item.dialogMinHeight).toEqual('162px');
    expect(item.dialogWidth).toEqual('307px');
  });
});
