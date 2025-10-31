import { signal } from '@angular/core';
import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  defaultLinkToolbarItem,
  defaultSecondaryButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultLinkWithImageToolbarItem,
  defaultLabelToolbarItem,
  getPrimaryToolbarItem,
  getSecondaryToolbarItem,
  getDeleteToolbarItem,
  getEditToolbarItem,
  getAddToolbarItem,
  getDefaultCustomHtmlToolbarItem,
  getDefaultCustomButtonToolbarItem,
  getLeftEditToolbarItem,
  getLeftDeleteToolbarItem,
  getLeftCustomButtonToolbarItem,
  getLeftCustomHtmlToolbarItem,
  getToolbarSeparator,
} from './toolbar-item';

describe('MEPToolbarItem', () => {
  describe('getPrimaryToolbarItem', () => {
    it('should return a create item (primary) item', () => {
      const toolbarItem = getPrimaryToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultCreateToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getPrimaryToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getSecondaryToolbarItem', () => {
    it('should return a secondary button toolbar item', () => {
      const toolbarItem = getSecondaryToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultSecondaryButtonToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getSecondaryToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getDeleteToolbarItem', () => {
    it('should return a delete toolbar item', () => {
      const toolbarItem = getDeleteToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultDeleteToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getDeleteToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getEditToolbarItem', () => {
    it('should return an edit toolbar item', () => {
      const toolbarItem = getEditToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultEditToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getEditToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getAddToolbarItem', () => {
    it('should return an add toolbar item', () => {
      const toolbarItem = getAddToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultAddToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getAddToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getDefaultCustomHtmlToolbarItem', () => {
    it('should return a custom HTML toolbar item', () => {
      const toolbarItem = getDefaultCustomHtmlToolbarItem({});

      expect(toolbarItem.template).toEqual(defaultCustomHtmlToolbarItem.template);
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getDefaultCustomHtmlToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

  describe('getDefaultCustomButtonToolbarItem ', () => {
    it('should return a custom button toolbar item', () => {
      const toolbarItem = getDefaultCustomButtonToolbarItem({});

      expect(toolbarItem.template).toEqual('customAction');
    });

    it('should return the item configured with specified options', () => {
      const options = {
        id: 'id',
        isDisabled: signal(true),
        tooltip: signal('tooltip'),
        isVisible: signal(false),
      };
      const toolbarItem = getDefaultCustomButtonToolbarItem(options);

      expect(toolbarItem).toEqual(expect.objectContaining({ ...options }));
    });
  });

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

  it('should provide default configuration for link toolbar item', () => {
    const item = defaultLinkToolbarItem;

    expect(item.template).toEqual('linkAction');
  });

  it('should provide default configuration for linkWithImage toolbar item', () => {
    const item = defaultLinkWithImageToolbarItem;

    expect(item.template).toEqual('linkWithImageAction');
  });

  it('should provide default configuration for label toolbar item', () => {
    const item = defaultLabelToolbarItem;

    expect(item.template).toEqual('labelToolbarItem');
  });

  describe('getLeftEditToolbarItem', () => {
    it('should return an edit toolbar item with location set to before', () => {
      const toolbarItem = getLeftEditToolbarItem({});

      expect(toolbarItem.template).toEqual('editAction');
      expect(toolbarItem.location).toEqual('before');
    });
  });

  describe('getLeftDeleteToolbarItem', () => {
    it('should return a delete toolbar item with location set to before', () => {
      const toolbarItem = getLeftDeleteToolbarItem({});

      expect(toolbarItem.template).toEqual('deleteAction');
      expect(toolbarItem.location).toEqual('before');
    });
  });

  describe('getLeftCustomButtonToolbarItem', () => {
    it('should return a custom button toolbar item with location set to before', () => {
      const toolbarItem = getLeftCustomButtonToolbarItem({});

      expect(toolbarItem.template).toEqual('customAction');
      expect(toolbarItem.location).toEqual('before');
    });
  });

  describe('getLeftCustomHtmlToolbarItem', () => {
    it('should return a custom HTML toolbar item with location set to before', () => {
      const toolbarItem = getLeftCustomHtmlToolbarItem({});

      expect(toolbarItem.template).toEqual('customHtmlAction');
      expect(toolbarItem.location).toEqual('before');
    });
  });

  describe('getToolbarSeparator', () => {
    it('should return a toolbar separator with default location set to before', () => {
      const toolbarItem = getToolbarSeparator();

      expect(toolbarItem.template).toEqual('toolbarSeparator');
      expect(toolbarItem.location).toEqual('before');
    });

    it('should return a toolbar separator with location set to after when specified', () => {
      const toolbarItem = getToolbarSeparator('after');

      expect(toolbarItem.template).toEqual('toolbarSeparator');
      expect(toolbarItem.location).toEqual('after');
    });

    it('should return a toolbar separator with location set to before when explicitly specified', () => {
      const toolbarItem = getToolbarSeparator('before');

      expect(toolbarItem.template).toEqual('toolbarSeparator');
      expect(toolbarItem.location).toEqual('before');
    });
  });
});
