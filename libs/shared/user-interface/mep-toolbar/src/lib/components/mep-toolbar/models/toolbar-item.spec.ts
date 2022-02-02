import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultAttachmentsToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultDuplicateToolbarItem,
  defaultEditToolbarItem,
  defaultLinkToolbarItem,
  defaultSecondaryButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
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
    const item = defaultCustomButtonToolbarItem;

    expect(item.template).toEqual('customAction');
  });

  it('should provide default configuration for custom HTML toolbar item', () => {
    const item = defaultCustomHtmlToolbarItem;

    expect(item.template).toEqual('customHtmlAction');
  });

  it('should provide default configuration for secondary button toolbar item', () => {
    const item = defaultSecondaryButtonToolbarItem;

    expect(item.template).toEqual('secondaryButtonAction');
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
