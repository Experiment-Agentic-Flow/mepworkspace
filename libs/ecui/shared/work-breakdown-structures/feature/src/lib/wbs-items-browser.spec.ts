import { TranslocoService } from '@jsverse/transloco';
import { WbsItemsBrowser } from './wbs-items-browser';
import {
  WbsHierarchy,
  WbsItemDto,
  BrowserListWbsItem,
  WbsItem,
  WbsTypeDto,
  WbsType,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { SearchState } from '@hcworkspace/ecui/ui-common';

describe('WbsItemsBrowser', () => {
  let subject: WbsItemsBrowser;
  let translation: TranslocoService;
  let wbsHierarchy: WbsHierarchy;

  beforeEach(() => {
    jest.resetAllMocks();
    translation = { translate: jest.fn((key: string) => key) } as unknown as TranslocoService;
    wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test', 2);
    subject = new WbsItemsBrowser(translation);
  });

  describe('languageChanged', () => {
    it('should refresh unassigned labels and empty state when the language changes', () => {
      subject.displayedWbsItems = [];
      subject.languageChanged();
      expect(subject.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noWbsItemsAvailable');

      const localHierarchy = WbsHierarchy.createSimpleHierarchy('testwbs');
      const noneItem = subject.createNoneWbsItem(localHierarchy.wbsTypes[0]);
      noneItem.unassignedName = 'changed';
      subject.flatWbsItems.push(noneItem);
      subject.languageChanged();
      expect(noneItem.unassignedName).toBe('itemsOrAssembliesBrowser.noneWbsItem');
      expect(noneItem.name).not.toBe('changed');
    });
  });

  describe('setWbsHierarchy', () => {
    it('should build displayed items when a hierarchy is provided', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      expect(subject.displayedWbsItems.length).toBe(2);
      expect(subject.showingSearchResults).toBe(false);
      expect(subject.flatWbsItems.length).toBeGreaterThan(0);
    });

    it('should return an empty list and skip building when the none hierarchy is provided', () => {
      const noneHierarchy = subject.createNoneWbsHierarchy();
      const result = subject.setWbsHierarchy(noneHierarchy);
      expect(result.length).toBe(0);
      expect(subject.displayedWbsItems.length).toBe(0);
    });
  });

  describe('setSelectedWbsItemById', () => {
    it('should select the matching item and expand its parents when an id is found', () => {
      const leafWbsItem = wbsHierarchy.wbsTypes.last().wbsItems[0];
      subject.setWbsHierarchy(wbsHierarchy);

      subject.setSelectedWbsItemById(leafWbsItem.id);

      const selectedBrowserItem = subject.flatWbsItems.find((wi) => wi.id === leafWbsItem.id);
      expect(selectedBrowserItem.isSelected).toBe(true);

      const parentBrowserItem = subject.flatWbsItems.find((wi) => wi.id === wbsHierarchy.wbsTypes[0].wbsItems[0].id);
      expect(parentBrowserItem.isExpanded).toBe(true);
    });

    it('should deselect and collapse all items when clearSelectedWbsItem is called', () => {
      const leafWbsItem = wbsHierarchy.wbsTypes.last().wbsItems[0];
      subject.setWbsHierarchy(wbsHierarchy);
      subject.setSelectedWbsItemById(leafWbsItem.id);

      subject.clearSelectedWbsItem();

      subject.flatWbsItems.forEach((wi) => {
        expect(wi.isSelected).toBe(false);
        expect(wi.isExpanded).toBe(false);
      });
    });

    it('should return undefined and not change selection when the id does not exist', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const result = subject.setSelectedWbsItemById('nonexistent-id');
      expect(result).toBeUndefined();
      subject.flatWbsItems.forEach((wi) => expect(wi.isSelected).toBe(false));
    });
  });

  describe('isBrowseByWbsNone', () => {
    it('should return false when browsing a regular hierarchy', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      expect(subject.isBrowseByWbsNone).toBe(false);
    });

    it('should return true when browsing the none hierarchy', () => {
      subject.wbsHierarchy = subject.createNoneWbsHierarchy();
      expect(subject.isBrowseByWbsNone).toBe(true);
    });
  });

  describe('createNoneWbsHierarchy', () => {
    it('should create the none hierarchy with the none id, empty wbs types, and a translated name', () => {
      const none = subject.createNoneWbsHierarchy();
      expect(none.id).toBe(subject.noneWbsId);
      expect(none.wbsTypes).toEqual([]);
      expect(none.name).toBe('itemsOrAssembliesBrowser.noneWbsHierarchy');
      expect(translation.translate).toHaveBeenCalledWith('itemsOrAssembliesBrowser.noneWbsHierarchy');
    });
  });

  describe('setSearchState', () => {
    it('should update search results and toggle search mode when a search state is provided', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const searchState = new SearchState();
      subject.setSearchState(searchState);
      expect(subject.showingSearchResults).toBe(true);

      subject.clearSearchState();
      expect(subject.showingSearchResults).toBe(false);
    });

    it('should filter displayed items to those matching the search text when search text is provided', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const searchState = new SearchState();
      searchState.searchInputText = 'wbsitem';
      subject.setSearchState(searchState);
      expect(subject.showingSearchResults).toBe(true);
      expect(subject.displayedWbsItems.length).toBeGreaterThan(0);
    });

    it('should perform a case-insensitive search when matchCase is false', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const searchState = new SearchState();
      searchState.searchInputText = 'WBSITEM';
      searchState.matchCase = false;
      subject.setSearchState(searchState);
      expect(subject.displayedWbsItems.length).toBeGreaterThan(0);
    });

    it('should return no results when search text does not match any item and matchCase is true', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const searchState = new SearchState();
      searchState.searchInputText = 'WBSITEM';
      searchState.matchCase = true;
      subject.setSearchState(searchState);
      expect(subject.displayedWbsItems.length).toBe(0);
    });
  });

  describe('initializeEmptyState', () => {
    it('should set the loading, empty, and search result messages for each state', () => {
      subject.initializeEmptyState(true);
      expect(subject.emptyStateData.title).toBe('loadingProgressText');
      expect(subject.emptyStateData.innerText).toBe('');

      subject.displayedWbsItems = [];

      subject.initializeEmptyState();
      expect(subject.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noWbsItemsAvailable');
      expect(subject.emptyStateData.innerText).toBe('');

      subject.showingSearchResults = true;
      subject.initializeEmptyState();
      expect(subject.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noWbsItemsMatchSearch');
      expect(subject.emptyStateData.innerText).toBe('itemsOrAssembliesBrowser.noWbsItemsMatchSearchGuide');
    });

    it('should return an empty state data with no title when displayed items exist and not loading', () => {
      subject.setWbsHierarchy(wbsHierarchy);
      const result = subject.initializeEmptyState();
      expect(result.title).toBe('');
      expect(result.innerText).toBe('');
    });
  });

  describe('filterToWbsItem', () => {
    it('should filter rows matching the assigned WBS item id when the item is assigned', () => {
      const callback = (row: { workBreakDownIds: { [wbsTypeCode: string]: string } }, code: string) =>
        row.workBreakDownIds[code];
      subject.wbsHierarchy = wbsHierarchy;
      const wbsTypeCode = subject.wbsHierarchy.wbsTypes.last().code;
      const wbsItem = subject.wbsHierarchy.wbsTypes.last().wbsItems[0];

      const emptyResult = subject.filterToWbsItem([], subject.wbsHierarchy, wbsItem, callback);
      expect(emptyResult.length).toBe(0);

      const rows = [
        { name: 'match', workBreakDownIds: { [wbsTypeCode]: wbsItem.id } },
        { name: 'no-match', workBreakDownIds: { [wbsTypeCode]: 'other-id' } },
      ];
      const result = subject.filterToWbsItem(rows, subject.wbsHierarchy, wbsItem, callback);
      expect(result.length).toBe(1);
      expect((result[0] as (typeof rows)[0]).name).toBe('match');
    });

    it('should filter rows that have no WBS assignment when the item is unassigned', () => {
      const callback = (row: { workBreakDownIds: { [wbsTypeCode: string]: string } }, code: string) =>
        row.workBreakDownIds[code];
      subject.wbsHierarchy = wbsHierarchy;
      const leafWbsType = subject.wbsHierarchy.wbsTypes.last();
      const noneItem = subject.createNoneWbsItem(leafWbsType);
      expect(noneItem.isUnassignedWbsItem).toBe(true);

      const rows = [
        { name: 'unassigned', workBreakDownIds: {} },
        { name: 'assigned', workBreakDownIds: { [leafWbsType.code]: 'some-id' } },
      ];
      const result = subject.filterToWbsItem(rows, subject.wbsHierarchy, noneItem, callback);
      expect(result.length).toBe(1);
      expect((result[0] as (typeof rows)[0]).name).toBe('unassigned');
    });
  });

  describe('BrowserListWbsItem.compare', () => {
    it('should compare WBS items by code and name', () => {
      const wbsItem1 = { code: '11', name: '22' };
      const wbsItem2 = { code: '11', name: '23' };
      const wbsItem3 = { code: '12', name: '22' };

      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem2)).toBe(-1);
      expect(BrowserListWbsItem.compare(wbsItem1, wbsItem1)).toBe(0);
      expect(BrowserListWbsItem.compare(wbsItem3, wbsItem1)).toBe(1);
    });
  });

  describe('BrowserListWbsItem.wbsTypeId', () => {
    it('should expose the wrapped WBS type id', () => {
      const wbsItemDto = new WbsItemDto();
      wbsItemDto.id = 'wi1';
      const wbsItem = new WbsItem(wbsItemDto);
      const wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt1';
      const wbsType = new WbsType(wbsTypeDto);
      wbsItem.wbsType = wbsType;
      const blwi = new BrowserListWbsItem(wbsItem);

      expect(blwi.wbsTypeId).toBe('wt1');
    });
  });
});
