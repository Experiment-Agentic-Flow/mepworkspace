import { SearchState, EmptyStateData } from '@hcworkspace/ecui/ui-common';
import { WbsHierarchy, WbsItem, WbsItemDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@ngneat/transloco';

export class BrowserListWbsItem {
  static wbsItemTitleSeparator = " - ";

  public static compare(wbsItem1: { code: string; name: string }, wbsItem2: { code: string; name: string }): number {
    return FieldUtils.compareCodeAndName(wbsItem1, wbsItem2);
  }

  wbsItemDto: WbsItemDto;

  isUnassignedWbsItem = false;

  constructor(init?: WbsItemDto) {

    if (init) {
      this.wbsItemDto = init;
    } else {
      this.wbsItemDto = new WbsItemDto();
    }
  }

  get code(): string { 
    return this.wbsItemDto.code;
  }
  get name(): string { 
    return this.wbsItemDto.name;
  }
  get id(): string { 
    return this.wbsItemDto.id;
  }
  get parentWorkBreakDownId(): string { 
    return this.wbsItemDto.parentWorkBreakDownId;
  }
  get workBreakDownTypeId(): string { 
    return this.wbsItemDto.workBreakDownTypeId;
  }
  
  //
  // I would prefer to not have these, but there are unit test that expect these
  //
  set code(value: string) { 
    this.wbsItemDto.code = value;
  }
  
  set name(value: string) { 
    this.wbsItemDto.name = value;
  }
  
  set id(value: string) { 
    this.wbsItemDto.id = value;
  }

  set parentWorkBreakDownId(value: string) { 
    this.wbsItemDto.parentWorkBreakDownId = value;
  }
  
  set workBreakDownTypeId(value: string) { 
    this.wbsItemDto.workBreakDownTypeId = value;
  }

  get title(): string {
    let title = "";

    const code = this.code?.trim();
    if (code) {
      title = code;
    }

    const name = this.name?.trim();
    if (name) {
      if (title) {
        title += BrowserListWbsItem.wbsItemTitleSeparator;
      }

      title += name;
    }

    return title;
  }

  levelNumber: number;
  isExpanded = false;
  private _isSelected = false;
  get isSelected(): boolean {
    return this._isSelected;
  }

  set isSelected(value: boolean) {
    this._isSelected = value;
  }

  parent: BrowserListWbsItem;
  children: BrowserListWbsItem[] = [];
  }

// Note: Variables/properties named xxxWbsItems are actually mainly of type BrowserListWbsItem, not WbsItem

export class WbsItemsBrowser {
  wbsHierarchy: WbsHierarchy;
  flatWbsItems: BrowserListWbsItem[] = [];
  hierWbsItems: BrowserListWbsItem[] = [];

  searchState: SearchState;
  showingSearchResults = false;
  noneWbsId = WbsHierarchy.noneWbsId;
  displayedWbsItems: BrowserListWbsItem[] = [];
  leafWbsHierarchyId = "";
  emptyStateData = new EmptyStateData();

  constructor(
    private readonly translation: TranslocoService) {
  }

  languageChanged() {
    this.initializeEmptyState();

    let noneWbsItem = this.flatWbsItems.find(wi => wi.isUnassignedWbsItem);
    if (noneWbsItem)
      noneWbsItem.name = this.translation.translate("itemsOrAssembliesBrowser.noneWbsItem");
  }  

  setWbsHierarchy(wbsHierarchy: WbsHierarchy): BrowserListWbsItem[] {
    const allWbsItems: WbsItem[] = [];

    this.wbsHierarchy = wbsHierarchy;
    this.wbsHierarchy.wbsTypes.forEach(wt => wt.wbsItems.forEach(wi => allWbsItems.push(wi)));

    this.hierWbsItems = [];
    this.flatWbsItems = [];
    this.displayedWbsItems = [];

    if (wbsHierarchy.id !== this.noneWbsId) {
      if (wbsHierarchy) {
        wbsHierarchy.wbsTypes.forEach(wt => {
          if ( ! wt.wbsItems)
            wt.wbsItems = allWbsItems.filter(wi => wi.wbsType.id == wt.id);
        });

        this.browseByWbsHierarchy(wbsHierarchy);
      }
    } 

    this.showingSearchResults = false;
    return this.displayedWbsItems;
  }

  setSelectedWbsItem(wbsItemId: string): BrowserListWbsItem | undefined {
    const selectedWbsItem = this.flatWbsItems.find(wi => wi.id == wbsItemId);
    if (selectedWbsItem) {
      this.flatWbsItems.forEach((wi) => {
        wi.isSelected = false;
        wi.isExpanded = false;
      });

      selectedWbsItem.isSelected = true;
      
      let parent = selectedWbsItem.parent;
      while (parent) {
        parent.isExpanded = true;
        parent = parent.parent;
      }
    }

    return selectedWbsItem;
  }


  clearSelectedWbsItem() {
    this.flatWbsItems.forEach((wi) => {
      wi.isSelected = false;
      wi.isExpanded = false;
    });
  }

  setSearchState(newSearchState : SearchState): BrowserListWbsItem[] {
    if (newSearchState) {
      this.searchWbsItems(newSearchState);
    }

    this.showingSearchResults = true;
    return this.displayedWbsItems;
  }

  clearSearchState() {
    this.searchState = new SearchState();
    this.showingSearchResults = false;
    this.clearSelectedWbsItem();
  }

  initializeEmptyState(isLoading = false): EmptyStateData {
    this.emptyStateData = new EmptyStateData();
    let key = "";
    let keyGuide = "";
    let icon = EmptyStateData.noIcon;

    if (isLoading) {
      key = "loadingProgressText";        
    } else if (this.displayedWbsItems.length == 0) {
      if (this.showingSearchResults) {
        key = "itemsOrAssembliesBrowser.noWbsItemsMatchSearch";
        keyGuide = "itemsOrAssembliesBrowser.noWbsItemsMatchSearchGuide";
        icon = "no-search-results.svg"
      } else {
        key = "itemsOrAssembliesBrowser.noWbsItemsAvailable";
        keyGuide = "";
      }
    }

    this.emptyStateData.title = key ? this.translation.translate(key) : "";
    this.emptyStateData.innerHtml = keyGuide ? this.translation.translate(keyGuide) : "";
    this.emptyStateData.icon = icon;

    return this.emptyStateData;
  }  

  public noneWbsTypeHierarchy(): WbsHierarchy {
    const noneWbsHierarchy = {} as WbsHierarchy;
    noneWbsHierarchy.wbsTypes = [];
    noneWbsHierarchy.id = this.noneWbsId;
    noneWbsHierarchy.name = this.translation.translate("itemsOrAssembliesBrowser.noneWbsHierarchy");
    return noneWbsHierarchy;
  }

  public getNoneWbsDto(wbsHierarchyId: string, wbsTypeId: string): WbsItemDto {
    const noneWbsDto = new WbsItemDto();
    noneWbsDto.id = this.noneWbsId;
    noneWbsDto.code = "";
    noneWbsDto.name = this.translation.translate("itemsOrAssembliesBrowser.noneWbsItem");
    noneWbsDto.rootWorkBreakDownTypeId = wbsHierarchyId;
    noneWbsDto.workBreakDownTypeId = wbsTypeId;
    return noneWbsDto;
  }

  get isBrowseByWbsNone(): boolean {
    return this.wbsHierarchy.id === this.noneWbsId;
  }
 
  buildWbsItems(wbses: BrowserListWbsItem[]): BrowserListWbsItem[] {
    const result: BrowserListWbsItem[] = [];
    wbses
      .filter((wbs) => !wbs.parentWorkBreakDownId)
      .sort(BrowserListWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNumber = 1;
        result.push(wbs);
        this.buildChildWbsItems(wbses, wbs);
      });

    return result;
  }

  buildChildWbsItems(wbses: BrowserListWbsItem[], parentWbs: BrowserListWbsItem) {
    wbses
      .filter((wbs) => wbs.parentWorkBreakDownId === parentWbs.id)
      .sort(BrowserListWbsItem.compare)
      .forEach((wbs) => {
        wbs.levelNumber = parentWbs.levelNumber + 1;
        wbs.parent = parentWbs;
        parentWbs.children.push(wbs);
        this.buildChildWbsItems(wbses, wbs);
      });
  }

  browseByWbsHierarchy(wbsHierarchy: WbsHierarchy): BrowserListWbsItem[] {
    this.displayedWbsItems = [];

    if (wbsHierarchy && wbsHierarchy.wbsTypes.length > 0) {
      this.leafWbsHierarchyId = wbsHierarchy.wbsTypes.last().id;

      this.flatWbsItems = [];
      
      let noneWbsItem = new BrowserListWbsItem(this.getNoneWbsDto(wbsHierarchy.id, this.leafWbsHierarchyId));
      noneWbsItem.isUnassignedWbsItem = true;

      let parentWbsIds: string[] = [];
      const wbsTypesWithWbsItems = wbsHierarchy.wbsTypes
        .filter((t) => t.wbsItems != undefined && t.wbsItems.length > 0)
        .sort((a, b) => b.order - a.order);

      if (
        wbsTypesWithWbsItems &&
        wbsTypesWithWbsItems.length > 0 &&
        wbsTypesWithWbsItems[0].id === this.leafWbsHierarchyId
      ) {
        wbsTypesWithWbsItems.forEach((wt) => {
          let wt_wbsItems = wt.wbsItems;

          if (parentWbsIds && parentWbsIds.length > 0) {
            wt_wbsItems = wt_wbsItems.filter((wbsItem) => parentWbsIds.indexOf(wbsItem.id) > -1);
            parentWbsIds = [];
          }

          wt_wbsItems.forEach((wbsItem: WbsItem) => {
            this.flatWbsItems.push(new BrowserListWbsItem(wbsItem.wbsItemDto));

            if (wbsItem.parentWbsItemId != undefined) {
              parentWbsIds.push(wbsItem.parentWbsItemId);
            }
          });
        });
      }

      if (this.flatWbsItems.length > 0) {
        this.hierWbsItems = this.buildWbsItems(this.flatWbsItems);
        this.displayedWbsItems = [...this.hierWbsItems, noneWbsItem];
      } else {
        this.displayedWbsItems = [noneWbsItem];
      }
    }

    return this.displayedWbsItems;
  }

  //this.browseByWbsItemId = wbsItem.id;

  filterToWbsItem(allRows: object[], wbsHierarchy: WbsHierarchy, wbsItemId: string, lookupWbsItemIdOnRow: (row: object, wbsTypeCode: string) => string): object[] {
    const isUnassignedItem = !wbsItemId || wbsItemId === WbsHierarchy.noneWbsId;
    let matchedRows: object[] = [];

    if (wbsHierarchy && wbsHierarchy.wbsTypes.length) {
      const wbsType = wbsHierarchy.wbsTypes.last();
      const wbsTypeCode = wbsType.code;
      if (!wbsTypeCode) {
        matchedRows = allRows;        
      } else if (isUnassignedItem) {
        matchedRows = allRows.filter((row) => ! lookupWbsItemIdOnRow(row, wbsTypeCode));
      } else {
        matchedRows = allRows.filter((row) => lookupWbsItemIdOnRow(row, wbsTypeCode) === wbsItemId);
      }
    }

    return matchedRows
  }

  searchWbsItems(searchState: SearchState): BrowserListWbsItem[] {

    this.searchState = searchState;
    let searchText = this.searchState.searchInputText;

    if ( ! this.searchState.matchCase)
      searchText = FieldUtils.toLocaleLowerCase(searchText);

    this.matchWbsItems(searchText, this.searchState.matchCase, this.searchState.matchWholeWord);

    return this.displayedWbsItems;
  }

  private matchWbsItems(searchText: string, matchCase: boolean, matchWholeWord: boolean) {
    if (searchText) {
      let results: BrowserListWbsItem[] = [];
      this.hierWbsItems.forEach(wbsItem => {
        let result = this.matchWbsItem(wbsItem, searchText, matchCase, matchWholeWord);
        if (result) {
          results.push(result);
        }
      });

      this.displayedWbsItems = results;
    }
  }

  private matchWbsItem(
    wbsItem: BrowserListWbsItem,
    searchText: string,
    matchCase: boolean,
    matchWholeWord: boolean
  ): BrowserListWbsItem | undefined {
    let matchedItem: BrowserListWbsItem | undefined = undefined;

    if (
      FieldUtils.findTextIn(wbsItem.name, searchText, matchCase, matchWholeWord) ||
      FieldUtils.findTextIn(wbsItem.code, searchText, matchCase, matchWholeWord)
    ) {
      matchedItem = new BrowserListWbsItem(wbsItem.wbsItemDto);
      matchedItem.levelNumber = wbsItem.levelNumber;
      matchedItem.isExpanded = false;
      matchedItem.children = [];
      let matchedChildren: BrowserListWbsItem[] = [];
      wbsItem.children.forEach((child) => {
        let childResult = this.matchWbsItem(child, searchText, matchCase, matchWholeWord);
        if (childResult) {
          matchedChildren.push(childResult);
        }
      });

      if (matchedChildren.length) 
        matchedItem.isExpanded = true;

      matchedItem.children = matchedChildren;
    } else {
      let matchedChildren: BrowserListWbsItem[] = [];
      wbsItem.children.forEach((child) => {
        let childResult = this.matchWbsItem(child, searchText, matchCase, matchWholeWord);
        if (childResult) {
          matchedChildren.push(childResult);
        }
      });
      if (matchedChildren.length > 0) {
        matchedItem = new BrowserListWbsItem(wbsItem.wbsItemDto);
        matchedItem.levelNumber = wbsItem.levelNumber;
        matchedItem.isExpanded = true;
        matchedItem.children = matchedChildren;
      }
    }

    return matchedItem;
  }
}
