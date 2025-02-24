import { TranslocoService } from "@ngneat/transloco";
import { BrowserListWbsItem, WbsItemsBrowser } from "./wbs-items-browser";
import { WbsHierarchy, WbsItemDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { SearchState } from "@hcworkspace/ecui/ui-common";


fdescribe('WbsItemsBrowser', () => {
  let subject: WbsItemsBrowser;
  let translate = (key: string) => { return key;}
  let translation = { translate: translate } as TranslocoService;
  let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test",2);
  beforeEach(() => {
      subject = new WbsItemsBrowser(translation);
  });

  it('should BrowserListWbsItem ', () => {
    let wbsItemDto = new WbsItemDto();
    wbsItemDto.id = "1";
    wbsItemDto.code = "A";
    
    let wbsItem = new BrowserListWbsItem();
    expect(wbsItem.id).toBeUndefined();

    wbsItem = new BrowserListWbsItem(wbsItemDto);
    expect(wbsItem.id).toBe("1");

    wbsItem.id = "id1";
    expect(wbsItem.id).toBe("id1");

    wbsItem.code = "code1";
    expect(wbsItem.code).toBe("code1");

    wbsItem.name = "name1";
    expect(wbsItem.name).toBe("name1");

    wbsItem.parentWorkBreakDownId = "1";
    expect(wbsItem.parentWorkBreakDownId).toBe("1");

    wbsItem.workBreakDownTypeId = "1";
    expect(wbsItem.workBreakDownTypeId).toBe("1");

    expect(wbsItem.title).toBe("code1" + BrowserListWbsItem.wbsItemTitleSeparator  + "name1");

    wbsItem.isSelected = true;
    expect(wbsItem.isSelected).toBe(true);

  });

  it('should setWbsHierarchy', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      expect(subject.displayedWbsItems.length).toBe(2);
  });

  it('should setSelectedWbsItem', () => {
    let selectedId = wbsHierarchy.wbsTypes.last().wbsItems[0].id;    
    subject.setWbsHierarchy(wbsHierarchy);
    subject.setSelectedWbsItem(selectedId);
    const selectedWbsItem = subject.flatWbsItems.find(wi => wi.id == selectedId);
    expect(selectedWbsItem.isSelected).toBe(true);
    subject.clearSelectedWbsItem();
    expect(selectedWbsItem.isSelected).toBe(false);
  });  

  it('should noneWbsTypeHierarchy', () => {
    let none = subject.noneWbsTypeHierarchy()
    expect(none.id).toBe(subject.noneWbsId);
  });  

  it('should setSearchState', () => {
    let searchState = new SearchState()
    subject.setSearchState(searchState);
    expect(subject.showingSearchResults).toBe(true);
    subject.clearSearchState();
    expect(subject.showingSearchResults).toBe(false); 

    searchState.searchInputText = "wbs";
    subject.setSearchState(searchState);
    
    
  });  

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

  it('should filterToWbsItem', () => {
    let rows: {name: string, workBreakDownIds: { [wbsTypeCode: string]: string }}[] = [];
    let callback = (row: {workBreakDownIds: { [wbsTypeCode: string]: string }}, code: string) => { return row.workBreakDownIds[code]}; 
    subject.wbsHierarchy = wbsHierarchy;
    let wbsTypeCode = subject.wbsHierarchy.wbsTypes.last().code;
    let wbsItemId = subject.wbsHierarchy.wbsTypes.last().wbsItems[0].id;
    let results = subject.filterToWbsItem(rows, subject.wbsHierarchy, wbsItemId, callback);
    expect(results.length).toBe(0);
    
    rows[0] = { name: "name1", workBreakDownIds: {}};
    rows[0].workBreakDownIds[wbsTypeCode] = wbsItemId;
    results = subject.filterToWbsItem(rows, subject.wbsHierarchy, wbsItemId, callback);
    expect(results.length).toBe(1);    
  }); 
});
