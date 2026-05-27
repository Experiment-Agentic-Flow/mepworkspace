import { WbsItemDto } from "../dto/wbsitem";
import { BrowserListWbsItem } from "./browserlist-wbsitem";
import { WbsItem } from "./wbs-hierarchy-type-item";

describe('BrowserListWbsItem', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  function buildItem(id: string, code: string, name: string): BrowserListWbsItem {
    const dto = new WbsItemDto();
    dto.id = id;
    dto.code = code;
    dto.name = name;
    return new BrowserListWbsItem(new WbsItem(dto));
  }

  describe('constructor', () => {
    it('should have undefined id and default property values when created without arguments', () => {
      const wbsItem = new BrowserListWbsItem();

      expect(wbsItem.id).toBeUndefined();
      expect(wbsItem.isSelected).toBe(false);
      expect(wbsItem.isExpanded).toBe(false);
      expect(wbsItem.children).toEqual([]);
    });

    it('should initialize id, code, and title from WbsItem when created with a WbsItem argument', () => {
      const wbsItem = buildItem("1", "code1", "name1");

      expect(wbsItem.id).toBe("1");
      expect(wbsItem.code).toBe("code1");
      expect(wbsItem.title).toBe("code1" + BrowserListWbsItem.defaultTitleSeparator + "name1");
      expect(wbsItem.isSelected).toBe(false);
      expect(wbsItem.isExpanded).toBe(false);
      expect(wbsItem.children).toEqual([]);
    });

    it('should update isSelected when set to true', () => {
      const wbsItem = buildItem("1", "code1", "name1");
      wbsItem.isSelected = true;
      expect(wbsItem.isSelected).toBe(true);
    });
  });

  describe('compare', () => {
    it('should return a negative number when first item code sorts before second item code', () => {
      const wbsItem1 = buildItem("1", "code1", "name1");
      const wbsItem2 = buildItem("2", "code2", "name2");

      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem2)).toBe(-1);
    });

    it('should return a positive number when first item code sorts after second item code', () => {
      const wbsItem1 = buildItem("1", "code2", "name1");
      const wbsItem2 = buildItem("2", "code1", "name2");

      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem2)).toBeGreaterThan(0);
    });

    it('should return zero when both items have the same code and name', () => {
      const wbsItem1 = buildItem("1", "code1", "name1");
      const wbsItem2 = buildItem("2", "code1", "name1");

      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem2)).toBe(0);
    });
  });

  describe('title', () => {
    it('should return code and name joined by defaultTitleSeparator when both code and name are present', () => {
      const wbsItem = buildItem("1", "code1", "name1");

      expect(wbsItem.title).toBe("code1 - name1");
      expect(BrowserListWbsItem.defaultTitleSeparator).toBe(" - ");
    });

    it('should return only the code when name is absent', () => {
      const dto = new WbsItemDto();
      dto.id = "1";
      dto.code = "code1";
      const wbsItem = new BrowserListWbsItem(new WbsItem(dto));

      expect(wbsItem.title).toBe("code1");
    });

    it('should return unassignedName when item has neither code nor name', () => {
      const wbsItem = new BrowserListWbsItem(new WbsItem(new WbsItemDto()));
      wbsItem.unassignedName = "(none)";

      expect(wbsItem.title).toBe("(none)");
    });

    it('should return empty string when item has neither code, name, nor unassignedName', () => {
      const wbsItem = new BrowserListWbsItem(new WbsItem(new WbsItemDto()));

      expect(wbsItem.title).toBe("");
    });
  });
});
