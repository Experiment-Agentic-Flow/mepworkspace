import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultAttachmentsToolbarItem,
  defaultCommonButtonToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultDuplicateToolbarItem,
  defaultEditToolbarItem,
  defaultLinkToolbarItem,
  defaultPrimaryButtonToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from './toolbar-item';

describe('MEPToolbarItem', () => {
  it('should provide default configuration for toolbar item', () => {
    const item = createToolbarItem();
    let disabled: boolean;
    let tooltipText: string;

    item.disableItem$.subscribe((_disabled) => (disabled = _disabled));
    item.tooltipText$.subscribe((_tooltipText) => (tooltipText = _tooltipText));

    expect(item.location).toEqual('after');
    expect(disabled).toBeFalsy();
    expect(item.tooltipText).toBeUndefined();
    expect(tooltipText).toBeUndefined();
  });

  it('should provide default configuration for add toolbar item', () => {
    const item = defaultAddToolbarItem;

    expect(item.template).toEqual('addAction');
  });

  it('should provide default configuration for edit toolbar item', () => {
    const item = defaultEditToolbarItem;

    expect(item.template).toEqual('editAction');
  });

  it('should provide default configuration for delete toolbar item', () => {
    const item = defaultDeleteToolbarItem;

    expect(item.template).toEqual('deleteAction');
  });

  it('should provide default configuration for create toolbar item', () => {
    const item = defaultCreateToolbarItem;

    expect(item.template).toEqual('createAction');
  });

  it('should provide default configuration for common button toolbar item', () => {
    const item = defaultCommonButtonToolbarItem;

    expect(item.template).toEqual('commonButtonAction');
  });

  it('should provide default configuration for primary button toolbar item', () => {
    const item = defaultPrimaryButtonToolbarItem;

    expect(item.templateCssClass).toEqual('btn btn-primary');
  });

  it('should provide default configuration for secondary button toolbar item', () => {
    const item = defaultSecondaryButtonToolbarItem;

    expect(item.templateCssClass).toEqual('btn btn-secondary');
  });

  it('should provide default configuration for create toolbar item', () => {
    const item = defaultDuplicateToolbarItem;

    expect(item.template).toEqual('duplicateAction');
  });

  it('should provide default configuration for attachments toolbar item', () => {
    const item = defaultAttachmentsToolbarItem;

    expect(item.template).toEqual('attachmentsAction');
  });

  it('should provide default configuration for link toolbar item', () => {
    const item = defaultLinkToolbarItem;

    expect(item.template).toEqual('linkAction');
  });
});
