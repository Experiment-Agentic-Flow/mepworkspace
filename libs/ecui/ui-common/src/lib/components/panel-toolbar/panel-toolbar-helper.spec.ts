import { PanelToolbarItem } from '../panel-toolbar/panel-toolbar.component';
import { PanelToolbarHelper } from './panel-toolbar-helper';

describe('PanelToolbarHelper', () => {
  let item1: PanelToolbarItem;
  let item2: PanelToolbarItem;
  let separator: PanelToolbarItem;
  let subject: PanelToolbarHelper;

  beforeEach(() => {
    jest.resetAllMocks();

    item1 = new PanelToolbarItem();
    item2 = new PanelToolbarItem();
    separator = new PanelToolbarItem();
    item1.name = 'hello';
    item2.name = 'goodbye';
    separator.name = 'separator';
    separator.isSeparator.set(true);

    subject = new PanelToolbarHelper([separator, item1, item2]);
  });

  describe('selectItem', () => {
    it('should return true and mark item as selected when item exists', () => {
      const result = subject.selectItem('hello');

      expect(result).toBe(true);
      expect(item1.selected).toBe(true);
    });

    it('should return false when item name does not exist', () => {
      const result = subject.selectItem('nonexistent');

      expect(result).toBe(false);
    });

    it('should return false when item is a separator', () => {
      const result = subject.selectItem('separator');

      expect(result).toBe(false);
      expect(separator.selected).toBe(false);
    });

    it('should deselect previously selected item when selecting a different item', () => {
      subject.selectItem('hello');
      expect(item1.selected).toBe(true);

      subject.selectItem('goodbye');

      expect(item1.selected).toBe(false);
      expect(item2.selected).toBe(true);
    });

    it('should keep item selected when selecting the same item again', () => {
      subject.selectItem('hello');

      subject.selectItem('hello');

      expect(item1.selected).toBe(true);
    });
  });

  describe('deselectSelected', () => {
    it('should deselect the currently selected item when one is selected', () => {
      item1.selected = true;

      subject.deselectSelected();

      expect(item1.selected).toBe(false);
    });

    it('should not throw when no item is selected', () => {
      expect(() => subject.deselectSelected()).not.toThrow();
    });
  });

  describe('findAndEnableItem', () => {
    it('should return the name of the first non-disabled non-separator item and mark it selected', () => {
      const result = subject.findAndEnableItem();

      expect(result).toBe('hello');
      expect(item1.selected).toBe(true);
    });

    it('should skip disabled items when finding the first enabled item', () => {
      item1.disabled = true;

      const result = subject.findAndEnableItem();

      expect(result).toBe('goodbye');
      expect(item2.selected).toBe(true);
    });

    it('should return undefined when all non-separator items are disabled', () => {
      item1.disabled = true;
      item2.disabled = true;

      const result = subject.findAndEnableItem();

      expect(result).toBeUndefined();
    });

    it('should skip separators when finding the first enabled item', () => {
      const result = subject.findAndEnableItem();

      expect(result).not.toBe('separator');
      expect(separator.selected).toBe(false);
    });
  });

  describe('updateItemTexts', () => {
    it('should set caption on item when translation returns a different value', () => {
      const translateMock = jest.fn((key: string) => `translated_${key}`);

      subject.updateItemTexts('prefix.', { translate: translateMock } as any);

      expect(item1.caption).toBe('translated_prefix.hello.itemCaption');
    });

    it('should not set caption on item when translation returns the key unchanged', () => {
      const translateMock = jest.fn((key: string) => key);
      item1.caption = 'original';

      subject.updateItemTexts('prefix.', { translate: translateMock } as any);

      expect(item1.caption).toBe('original');
    });

    it('should set panelTitle on item when translation returns a different value', () => {
      const translateMock = jest.fn((key: string) => `translated_${key}`);

      subject.updateItemTexts('prefix.', { translate: translateMock } as any);

      expect(item1.panelTitle).toBe('translated_prefix.hello.panelTitle');
    });

    it('should skip separators when updating item texts', () => {
      const translateMock = jest.fn((key: string) => `translated_${key}`);

      subject.updateItemTexts('prefix.', { translate: translateMock } as any);

      expect(separator.caption).toBeUndefined();
      expect(separator.panelTitle).toBeUndefined();
    });

    it('should use translateKey instead of name when translateKey is set', () => {
      const translateMock = jest.fn((key: string) => `translated_${key}`);
      item1.translateKey = 'customKey';

      subject.updateItemTexts('prefix.', { translate: translateMock } as any);

      expect(item1.caption).toBe('translated_prefix.customKey.itemCaption');
    });
  });
});
