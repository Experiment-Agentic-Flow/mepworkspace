import { createEditingOptions } from './editing-options';

describe('createEditingOptions', () => {
  it('should provide default grid editing options', () => {
    const options = createEditingOptions();

    expect(options.allowAdding).toBeFalsy();
    expect(options.allowDeleting).toBeFalsy();
    expect(options.allowUpdating).toBeTruthy();
    expect(options.mode).toEqual('row');
    expect(options.useIcons).toBeTruthy();
    expect(options.texts.confirmDeleteMessage).toBeNull();
    expect(options.selectTextOnEditStart).toBeTruthy();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createEditingOptions({
      allowAdding: false,
      allowDeleting: false,
      allowUpdating: false,
      mode: 'cell',
      useIcons: false,
      texts: { confirmDeleteMessage: 'message' },
      selectTextOnEditStart: false,
    });

    expect(options.allowAdding).toBeFalsy();
    expect(options.allowDeleting).toBeFalsy();
    expect(options.allowUpdating).toBeFalsy();
    expect(options.mode).toEqual('cell');
    expect(options.useIcons).toBeFalsy();
    expect(options.texts.confirmDeleteMessage).toEqual('message');
    expect(options.selectTextOnEditStart).toBeFalsy();
  });
});
