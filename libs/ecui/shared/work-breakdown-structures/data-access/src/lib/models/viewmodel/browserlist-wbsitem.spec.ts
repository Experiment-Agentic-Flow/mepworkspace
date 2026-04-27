import { WbsItemDto } from "../dto/wbsitem";
import { BrowserListWbsItem } from "./browserlist-wbsitem";
import { WbsItem } from "./wbs-hierarchy-type-item";

describe('BrowserListWbsItem', () => {
  let subject: BrowserListWbsItem;

  beforeEach(() => {
      subject = new BrowserListWbsItem();
  });

  describe('component creation', () => {
    it('should create', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = "1";
      wbsItemDto.code = "code1";
      wbsItemDto.name = "name1";
      
      let wbsItem = new BrowserListWbsItem();
      expect(wbsItem.id).toBeUndefined();

      wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      expect(wbsItem.id).toBe("1");

      expect(wbsItem.title).toBe("code1" + BrowserListWbsItem.defaultTitleSeparator  + "name1");

      wbsItem.isSelected = true;
      expect(wbsItem.isSelected).toBe(true);
    });
  });

  describe('compare', () => {
    it('should compare', () => {
      let wbsItemDto1 = new WbsItemDto();
      wbsItemDto1.id = "1";
      wbsItemDto1.code = "code1";
      wbsItemDto1.name = "name1";
     
      let wbsItem1= new BrowserListWbsItem(new WbsItem(wbsItemDto1));

      let wbsItemDto2 = new WbsItemDto();
      wbsItemDto2.id = "1";
      wbsItemDto2.code = "code2";
      wbsItemDto2.name = "name2";
     
      let wbsItem2 = new BrowserListWbsItem(new WbsItem(wbsItemDto2));

      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem2)).toBe(-1);
    });
  });

  describe('title', () => {
    it('should getTitle', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = "1";
      wbsItemDto.code = "code1";
      wbsItemDto.name = "name1";
     
      let wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));

      expect(wbsItem.title).toBe("code1 - name1");

      wbsItemDto = new WbsItemDto();

      wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.unassignedName = "(none)";
      expect(wbsItem.title).toBe("(none)");
    });
  });
});
