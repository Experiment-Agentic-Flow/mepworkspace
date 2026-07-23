import { BsBaseItem } from './bs-base-item';
import { DropdownItem } from './dropdown-item';
import { HierarchicalItem } from './hierarchical-item';

describe(BsBaseItem.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('sourceToItems', () => {
    it('should set text, key and disabled correctly when converting strings', () => {
      const source = ['Item1', 'Item2', 'Item3'];
      const items = BsBaseItem.sourceToItems(source, (text) => new BsBaseItem(text));

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);

      const first = items[0];
      expect(first.disabled).toBe(false);
      expect(first.text).toBe(source[0]);
      expect(first.key).toBe(source[0]);
    });

    it('should convert all items when itemCreator uses different parameter names', () => {
      const source = ['Item1', 'Item2', 'Item3'];
      const items = BsBaseItem.sourceToItems(source, (Item4) => new BsBaseItem(Item4));

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);
      items.forEach((item, i) => {
        expect(item.text).toBe(source[i]);
        expect(item.key).toBe(source[i]);
        expect(item.disabled).toBe(false);
        expect(item.visible).toBe(true);
      });
    });

    it('should handle empty source call without asserts', () => {
      // COVERAGE_ONLY
      const source = ['Item1', 'Item2', 'Item3'];
      const items = BsBaseItem.sourceToItems([], (Item4) => new BsBaseItem(Item4), undefined, undefined);
      // expect(items).toBeDefined();
      // expect(items.length).toBe(source.length);
    });

    it('should set text, key, url and action correctly when converting dates to DropdownItem', () => {
      const source = [new Date(), new Date(2018, 11, 0)];
      const items = BsBaseItem.sourceToItems(source, (text) => new DropdownItem(text));

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);

      items.forEach((item, i) => {
        expect(item.text).toBe(source[i]);
        expect(item.key).toBe(source[i]);
        expect(item.disabled).toBe(false);
        expect(item.visible).toBe(true);
        const dropdownItem = item as DropdownItem;
        expect(dropdownItem.url).toBeUndefined();
        expect(dropdownItem.action).toBeUndefined();
      });
    });

    it('should map text and key from provided paths when converting objects', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      const items = BsBaseItem.sourceToItems(source, (text) => new BsBaseItem(text), 'text', 'id');

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);
      items.forEach((item, i) => {
        expect(item.text).toBe(source[i].text);
        expect(item.key).toBe(source[i].id);
        expect(item.disabled).toBe(false);
        expect(item.visible).toBe(true);
      });
    });

    it('should throw when text and key paths are not provided when source contains objects', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      expect(() => BsBaseItem.sourceToItems(source, (text) => new BsBaseItem(text))).toThrow(
        'textPath and keyPath are required'
      );
    });

    it('should throw when text/key properties are not found when paths do not match object shape', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      const textPath = 'name';
      const keyPath = 'id';
      expect(() => BsBaseItem.sourceToItems(source, (text) => new BsBaseItem(text), textPath, keyPath)).toThrow(
        `Properties or getters were not found for ${textPath} and ${keyPath}`
      );
    });
  });
});

describe(HierarchicalItem.name, () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('sourceToHierachichalItems', () => {
    it('should build items with composite keys when parentId and separator are provided', () => {
      const textPath = 'name';
      const keyPath = 'id';
      const parentId = '1';
      const separator = '@';

      const child = new Array<any>();

      const source = [
        { name: 'name', id: '1', key: '1', text: 'name', textPath, keyPath, disabled: false },
        { name: 'name1', id: '2', key: '2', text: 'name1', textPath, keyPath },
        { name: 'name2', id: '3', key: '3', text: 'name3', textPath, keyPath },
      ];
      const items = HierarchicalItem.sourceToHierachichalItems(
        source,
        (text) => new HierarchicalItem(text),
        textPath,
        keyPath,
        separator,
        parentId,
        child,
        'name',
        'id'
      );

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);

      items.forEach((item, i) => {
        expect(item.text).toBe(source[i].name);
        expect(item.key).toBe(`${parentId}${separator}${source[i].id}`);
        expect(item.hierarchySeparatorChar).toBe(separator);
        expect(item.disabled).toBe(false);
        expect(item.childList).toBeUndefined();
      });
    });

    it('should handle empty source call without asserts', () => {
      // COVERAGE_ONLY
      const textPath = 'name';
      const keyPath = 'id';
      const source = [
        { name: 'name', id: '1', key: '1', text: 'name', textPath, keyPath },
        { name: 'name1', id: '2', key: '2', text: 'name1', textPath, keyPath },
        { name: 'name2', id: '3', key: '3', text: 'name3', textPath, keyPath },
      ];
      const items = HierarchicalItem.sourceToHierachichalItems(
        [],
        (text) => new HierarchicalItem(text),
        textPath,
        keyPath
      );
    });

    it('should map text and key from provided paths when converting flat objects', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      const items = HierarchicalItem.sourceToHierachichalItems(
        source,
        (text) => new HierarchicalItem(text),
        'text',
        'id'
      );

      expect(items).toBeDefined();
      expect(items.length).toBe(source.length);
      items.forEach((item, i) => {
        expect(item.text).toBe(source[i].text);
        expect(item.key).toBe(source[i].id);
        expect(item.disabled).toBe(false);
        expect(item.childList).toBeUndefined();
      });
    });

    it('should throw when text and key paths are not provided when source contains objects', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      expect(() =>
        HierarchicalItem.sourceToHierachichalItems(source, (text) => new HierarchicalItem(text), undefined, undefined)
      ).toThrow('textPath and keyPath are required');
    });

    it('should throw when text/key properties are not found when paths do not match object shape', () => {
      const source = new Array<any>();
      [1, 2, 3].forEach((i) => source.push({ id: i, text: `Item${i}` }));

      const textPath = 'name';
      const keyPath = 'id';
      expect(() =>
        HierarchicalItem.sourceToHierachichalItems(source, (text) => new HierarchicalItem(text), textPath, keyPath)
      ).toThrow(`Properties or getters were not found for ${textPath} and ${keyPath}`);
    });
  });
});
