import { TranslocoService } from "@jsverse/transloco";
import { WbsItemsBrowser } from "./wbs-items-browser";
import { WbsHierarchy, WbsItemDto, BrowserListWbsItem, WbsItem, WbsTypeDto, WbsType } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { SearchState } from "@hcworkspace/ecui/ui-common";

describe('WbsItemsBrowser', () => {
  let subject: WbsItemsBrowser;
  let translate = (key: string) => { return key;}
  let translation = { translate: translate } as TranslocoService;
  let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test",2);
  beforeEach(() => {
      subject = new WbsItemsBrowser(translation);
  });

  describe('languageChanged', () => {
    it('should languageChanged', () => {
      subject.emptyStateData.title = "";
      subject.languageChanged();
      expect(subject.emptyStateData.title).toBeTruthy();
      let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("testwbs");
      let wbsItem = subject.createNoneWbsItem(wbsHierarchy.wbsTypes[0]);
      wbsItem.unassignedName = "changed";
      subject.flatWbsItems.push(wbsItem);
      subject.languageChanged();
      expect(wbsItem.name).not.toBe("changed");
    });
  });

  describe('setWbsHierarchy', () => {
    it('should setWbsHierarchy', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      expect(subject.displayedWbsItems.length).toBe(2);
    });
  });

  describe('setSelectedWbsItemById', () => {
    it('should setSelectedWbsItemById', () => {
      let selectedId = wbsHierarchy.wbsTypes.last().wbsItems[0].id;
      subject.setWbsHierarchy(wbsHierarchy);
      subject.setSelectedWbsItemById(selectedId);
      const selectedWbsItem = subject.flatWbsItems.find(wi => wi.id == selectedId);
      expect(selectedWbsItem.isSelected).toBe(true);
      subject.clearSelectedWbsItem();
      expect(selectedWbsItem.isSelected).toBe(false);
    });
  });

  describe('isBrowseByWbsNone', () => {
    it('should isBrowseByWbsNone', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      expect(subject.isBrowseByWbsNone).toBe(false);
    });
  });

  describe('createNoneWbsHierarchy', () => {
    it('should noneWbsTypeHierarchy', () => {
      let none = subject.createNoneWbsHierarchy()
      expect(none.id).toBe(subject.noneWbsId);
    });
  });

  describe('setSearchState', () => {
    it('should setSearchState', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      let searchState = new SearchState()
      subject.setSearchState(searchState);
      expect(subject.showingSearchResults).toBe(true);
      subject.clearSearchState();
      expect(subject.showingSearchResults).toBe(false); 

      searchState.searchInputText = "code";
      subject.setSearchState(searchState);
      
      searchState.searchInputText = "Code";
      subject.setSearchState(searchState);    
      
      searchState.searchInputText = "Code";
      searchState.matchCase = true;
      subject.setSearchState(searchState); 
      
      searchState.searchInputText = "test";
      searchState.matchCase = true;
      subject.setSearchState(searchState);
    });
  });

  describe('initializeEmptyState', () => {
    it('should initializeEmptyState', () => {
      subject.initializeEmptyState(true);
      expect(subject.emptyStateData.title).toBe("loadingProgressText");

      subject.displayedWbsItems = []

      subject.initializeEmptyState();
      expect(subject.emptyStateData.title).toBe("itemsOrAssembliesBrowser.noWbsItemsAvailable");

      subject.showingSearchResults = true;
      subject.initializeEmptyState();
      expect(subject.emptyStateData.title).toBe("itemsOrAssembliesBrowser.noWbsItemsMatchSearch");
    });
  });

  describe('filterToWbsItem', () => {
    it('should filterToWbsItem', () => {
      let rows: {name: string, workBreakDownIds: { [wbsTypeCode: string]: string }}[] = [];
      let callback = (row: {workBreakDownIds: { [wbsTypeCode: string]: string }}, code: string) => { return row.workBreakDownIds[code]}; 
      subject.wbsHierarchy = wbsHierarchy;
      let wbsTypeCode = subject.wbsHierarchy.wbsTypes.last().code;
      let wbsItem = subject.wbsHierarchy.wbsTypes.last().wbsItems[0];
      let results = subject.filterToWbsItem(rows, subject.wbsHierarchy, wbsItem, callback);
      expect(results.length).toBe(0);
      
      rows[0] = { name: "name1", workBreakDownIds: {}};
      rows[0].workBreakDownIds[wbsTypeCode] = wbsItem.id;
      results = subject.filterToWbsItem(rows, subject.wbsHierarchy, wbsItem, callback);
      expect(results.length).toBe(1);    
    });
  });

  describe('general', () => {
    it('should compare', () => {
      let wbsItem1 = { code: "11", name: "22"};
      let wbsItem2 = { code: "11", name: "23"};
      let wbsItem3 = { code: "12", name: "22"};
      
      let cmp = BrowserListWbsItem.compare(wbsItem1, wbsItem2);
      expect(cmp).toBe(-1);

      cmp = BrowserListWbsItem.compare(wbsItem1, wbsItem1);
      expect(cmp).toBe(0);

      cmp = BrowserListWbsItem.compare(wbsItem3, wbsItem1);
      expect(cmp).toBe(1);
    });

    it('should workBreakDownTypeId', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id ="wi1";
      let wbsItem = new WbsItem(wbsItemDto);
      let wbsTypeDto = new WbsTypeDto();    
      wbsTypeDto.id ="wt1";
      let wbsType = new WbsType(wbsTypeDto);
      wbsItem.wbsType = wbsType;
      let blwi = new BrowserListWbsItem(wbsItem);

      expect(blwi.wbsTypeId).toBe("wt1");
    });
  });
});
