import { SearchState, EmptyStateData } from '@hcworkspace/ecui/ui-common';
import {
  WbsHierarchy,
  WbsItem,
  WbsType,
  BrowserListWbsItem,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@jsverse/transloco';

// Note: Variables/properties named xxxWbsItems are actually mainly of type BrowserListWbsItem, not WbsItem

export class WbsItemsBrowser {
  wbsHierarchy: WbsHierarchy;
  flatWbsItems: BrowserListWbsItem[] = [];
  hierWbsItems: BrowserListWbsItem[] = [];

  searchState: SearchState;
  showingSearchResults = false;
  noneWbsId = WbsHierarchy.noneWbsId;
  displayedWbsItems: BrowserListWbsItem[] = [];
  leafWbsHierarchyId = '';
  emptyStateData = new EmptyStateData();

  constructor(private readonly translation: TranslocoService) {}

  languageChanged() {
    let noneWbsItems = this.flatWbsItems.filter((wi) => wi.isUnassignedWbsItem);
    noneWbsItems.forEach((wi) => {
      wi.unassignedName = this.translation.translate('itemsOrAssembliesBrowser.noneWbsItem');
    });

    this.initializeEmptyState();
  }

  setWbsHierarchy(wbsHierarchy: WbsHierarchy): BrowserListWbsItem[] {
    const allWbsItems: WbsItem[] = [];

    this.wbsHierarchy = wbsHierarchy;
    this.wbsHierarchy.wbsTypes.forEach((wt) => wt.wbsItems.forEach((wi) => allWbsItems.push(wi)));

    this.hierWbsItems = [];
    this.flatWbsItems = [];
    this.displayedWbsItems = [];

    if (wbsHierarchy.id !== this.noneWbsId) {
      if (wbsHierarchy) {
        wbsHierarchy.wbsTypes.forEach((wt) => {
          if (!wt.wbsItems) {
            wt.wbsItems = allWbsItems.filter((wi) => wi.wbsType.id == wt.id);
          }
        });

        this.browseByWbsHierarchy(wbsHierarchy);
      }
    }

    this.showingSearchResults = false;
    return this.displayedWbsItems;
  }

  setSelectedWbsItemById(wbsItemId: string): BrowserListWbsItem | undefined {
    const selectedWbsItem = this.flatWbsItems.find((wi) => wi.id == wbsItemId);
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

  setSearchState(newSearchState: SearchState): BrowserListWbsItem[] {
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
    let key = '';
    let keyGuide = '';
    let icon = EmptyStateData.noIcon;

    if (isLoading) {
      key = 'loadingProgressText';
    } else if (this.displayedWbsItems.length == 0) {
      if (this.showingSearchResults) {
        key = 'itemsOrAssembliesBrowser.noWbsItemsMatchSearch';
        keyGuide = 'itemsOrAssembliesBrowser.noWbsItemsMatchSearchGuide';
        icon = 'no-search-results.svg';
      } else {
        key = 'itemsOrAssembliesBrowser.noWbsItemsAvailable';
        keyGuide = '';
      }
    }

    this.emptyStateData.title = key ? this.translation.translate(key) : '';
    this.emptyStateData.innerText = keyGuide ? this.translation.translate(keyGuide) : '';
    this.emptyStateData.icon = icon;

    return this.emptyStateData;
  }

  public createNoneWbsHierarchy(): WbsHierarchy {
    const noneWbsHierarchy = {} as WbsHierarchy;
    noneWbsHierarchy.wbsTypes = [];
    noneWbsHierarchy.id = this.noneWbsId;
    noneWbsHierarchy.name = this.translation.translate('itemsOrAssembliesBrowser.noneWbsHierarchy');
    return noneWbsHierarchy;
  }

  public createNoneWbsItem(wbsType: WbsType, wbsItemId = this.noneWbsId): BrowserListWbsItem {
    const wbsItem = new WbsItem();
    wbsItem.id = wbsItemId;
    wbsItem.wbsType = wbsType;

    const noneWbsItem = new BrowserListWbsItem(wbsItem);
    noneWbsItem.unassignedName = this.translation.translate('itemsOrAssembliesBrowser.noneWbsItem');
    return noneWbsItem;
  }

  get isBrowseByWbsNone(): boolean {
    return this.wbsHierarchy.id === this.noneWbsId;
  }

  buildWbsItems(wbses: BrowserListWbsItem[]): BrowserListWbsItem[] {
    const result: BrowserListWbsItem[] = [];
    wbses
      .filter((wbs) => !wbs.parentWbsItemId)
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
      .filter((wbs) => wbs.parentWbsItemId === parentWbs.id)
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
    this.flatWbsItems = [];

    if (!wbsHierarchy || wbsHierarchy.id === this.noneWbsId || wbsHierarchy.wbsTypes.length === 0) {
      return this.displayedWbsItems;
    }

    const leafWbsType = wbsHierarchy.wbsTypes.last();

    this.leafWbsHierarchyId = leafWbsType.id;

    let noneWbsItem = this.createNoneWbsItem(leafWbsType);

    let parentWbsIds: string[] = [];
    const wbsTypesWithWbsItemsReverseOrder = wbsHierarchy.wbsTypes
      .filter((t) => t.wbsItems != undefined && t.wbsItems.length > 0)
      .sort((a, b) => b.order - a.order);

    if (
      wbsTypesWithWbsItemsReverseOrder &&
      wbsTypesWithWbsItemsReverseOrder.length > 0 &&
      wbsTypesWithWbsItemsReverseOrder[0].id === this.leafWbsHierarchyId
    ) {
      wbsTypesWithWbsItemsReverseOrder.forEach((wt) => {
        let wt_wbsItems = wt.wbsItems;

        if (parentWbsIds && parentWbsIds.length > 0) {
          wt_wbsItems = wt_wbsItems.filter((wbsItem) => parentWbsIds.indexOf(wbsItem.id) > -1);
          parentWbsIds = [];
        }

        wt_wbsItems.forEach((wbsItem: WbsItem) => {
          this.flatWbsItems.push(new BrowserListWbsItem(wbsItem));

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

    this.flatWbsItems.push(noneWbsItem);

    return this.displayedWbsItems;
  }

  filterToWbsItem(
    allRows: object[],
    wbsHierarchy: WbsHierarchy,
    wbsItem: WbsItem,
    lookupWbsItemIdOnRow: (row: object, wbsTypeCode: string) => string
  ): object[] {
    let matchedRows: object[] = [];

    if (wbsHierarchy && wbsHierarchy.wbsTypes.length) {
      const wbsType = wbsHierarchy.wbsTypes.last();

      if (wbsItem.isUnassignedWbsItem) {
        matchedRows = allRows.filter((row) => {
          return !lookupWbsItemIdOnRow(row, wbsType.code);
        });
      } else {
        matchedRows = allRows.filter((row) => {
          return lookupWbsItemIdOnRow(row, wbsType.code) === wbsItem.id;
        });
      }
    }

    return matchedRows;
  }

  searchWbsItems(searchState: SearchState): BrowserListWbsItem[] {
    this.searchState = searchState;
    let searchText = this.searchState.searchInputText;

    if (!this.searchState.matchCase) {
      searchText = FieldUtils.toLocaleLowerCase(searchText);
    }

    this.matchWbsItems(searchText, this.searchState.matchCase, this.searchState.matchWholeWord);

    return this.displayedWbsItems;
  }

  private matchWbsItems(searchText: string, matchCase: boolean, matchWholeWord: boolean) {
    if (searchText) {
      let results: BrowserListWbsItem[] = [];
      this.hierWbsItems.forEach((wbsItem) => {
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
      matchedItem = new BrowserListWbsItem(wbsItem);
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

      if (matchedChildren.length) {
        matchedItem.isExpanded = true;
      }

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
        matchedItem = new BrowserListWbsItem(wbsItem);
        matchedItem.levelNumber = wbsItem.levelNumber;
        matchedItem.isExpanded = true;
        matchedItem.children = matchedChildren;
      }
    }

    return matchedItem;
  }
}
