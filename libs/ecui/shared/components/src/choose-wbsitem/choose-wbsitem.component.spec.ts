import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { WbsItemDto, WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UserAppChooseWbsItem, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { KeyboardEventKey, SearchState, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  WbsHierarchy,
  WbsItem,
  BrowserListWbsItem,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ChooseWbsItemComponent } from './choose-wbsitem.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';

describe('ChooseWbsItemComponent', () => {
  let component: ChooseWbsItemComponent;
  let fixture: ComponentFixture<ChooseWbsItemComponent>;

  beforeEach(async () => {
    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of({ search: { recentTexts: ['concrete'], matchCase: false, matchWholeWord: false } });
      },

      setSettingByKeys(value, key) {},
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        ChooseWbsItemComponent,
        EstimateClItemRowComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent,
      ],
      providers: [
        { provide: Store },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseWbsItemComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should load app data settings and populate searchState when initialized', () => {
      const spy = jest.spyOn(component, 'loadAppDataSettings');
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.searchState.recentTexts.length).toBeTruthy();
      expect(component.searchState.matchCase).toBe(false);
      expect(component.searchState.matchWholeWord).toBe(false);
    });
  });

  describe('ngOnChanges', () => {
    it('should not call init when changes are undefined or empty, but should call init when valid changes are provided', () => {
      const spy = jest.spyOn(component, 'init');
      component.ngOnChanges(undefined);
      expect(spy).not.toHaveBeenCalled();
      component.ngOnChanges({});
      expect(spy).not.toHaveBeenCalled();
      component.ngOnChanges({ something: {} as SimpleChange });
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ wbsHierarchyId: component.wbsHierarchyId }));
    });
  });

  describe('ngAfterViewChecked', () => {
    it('should set focus', () => {
      const spy = jest.spyOn(component.focusHelper, 'setFocusOnPendingId');
      component.ngAfterViewChecked();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('wbsLoadSaveSetup', () => {
    it('should call wbsHierarchyChangeNotified when wbsHierarchyUpdated$ emits', () => {
      const spy = jest.spyOn(component, 'wbsHierarchyChangeNotified');
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test-hierarchy');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsHierarchy: component.wbsHierarchy, patch: new JsonPatch() };
      update.patch.replace('name', 'hello');
      const originalId = component.wbsHierarchy.id;

      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyUpdated$', 'get', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(originalId, expect.anything());
    });

    it('should call wbsTypeChangeNotified when wbsTypeUpdated$ emits', () => {
      const spy = jest.spyOn(component, 'wbsTypeChangeNotified');
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsType: component.wbsHierarchy.wbsTypes[0], patch: new JsonPatch() };
      update.patch.replace('name', 'hello');

      jest.spyOn(wbsLoadSaveStub, 'wbsTypeUpdated$', 'get', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(update.wbsType.id, expect.anything());
    });

    it('should call wbsItemChangeNotified when wbsItemUpdated$ emits', () => {
      const spy = jest.spyOn(component, 'wbsItemChangeNotified');
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = { wbsItem: component.wbsHierarchy.wbsTypes[0].wbsItems[0], patch: new JsonPatch() };
      update.patch.replace('name', 'hello');

      jest.spyOn(wbsLoadSaveStub, 'wbsItemUpdated$', 'get', 'get').mockReturnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });

    it('should call wbsHierarchyChangeNotified with Delete when wbsHierarchyDeleted$ emits', () => {
      const spy = jest.spyOn(component, 'wbsHierarchyChangeNotified');
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deletedId = component.wbsHierarchy.id;

      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchyDeleted$', 'get', 'get').mockReturnValue(of(deletedId) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(deletedId, expect.anything());
      expect(component.wbsHierarchy.wbsTypes.length).toBe(0);
    });

    it('should call wbsItemChangeNotified with Delete when wbsItemDeleted$ emits', () => {
      const spy = jest.spyOn(component, 'wbsItemChangeNotified');
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deleted = {
        wbsTypeId: component.wbsHierarchy.wbsTypes[0].id,
        wbsItemId: component.wbsHierarchy.wbsTypes[0].wbsItems[0].id,
      };

      jest.spyOn(wbsLoadSaveStub, 'wbsItemDeleted$', 'get', 'get').mockReturnValue(of(deleted) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalledWith(deleted.wbsTypeId, deleted.wbsItemId, expect.anything());
    });
  });

  describe('initSucceeded', () => {
    it('should set wbsHierarchy, populate allWbsItems, and set loading to false when initSucceeded is called', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test', 2);
      component.loading = true;
      component.initSucceeded(wbsHierarchy);
      expect(component.loading).toBe(false);
      expect(component.wbsHierarchy).toBe(wbsHierarchy);
      expect(component.allWbsItems.length).toBe(2);
    });
  });

  describe('initFailed', () => {
    it('should reset wbsHierarchy and set loading to false when initFailed is called', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      component.wbsHierarchy = wbsHierarchy;
      component.loading = true;
      component.initFailed({ error: {} } as HttpErrorResponse);
      expect(component.loading).toBe(false);
      expect(component.wbsHierarchy.wbsTypes.length).toBe(0);
    });
  });

  describe('loadAppDataSettings', () => {
    it('should reset all search state properties to defaults when called with empty value', () => {
      const value = {} as UserAppChooseWbsItem;
      component.searchState.matchCase = true;
      component.searchState.matchWholeWord = true;
      component.searchState.recentTexts = ['old'];
      component.loadAppDataSettings(value);
      expect(component.searchState.matchCase).toBe(false);
      expect(component.searchState.matchWholeWord).toBe(false);
      expect(component.searchState.recentTexts).toEqual([]);
    });

    it('should apply provided search settings when called with valid UserAppChooseWbsItem', () => {
      const value = {
        search: { matchCase: true, matchWholeWord: true, recentTexts: ['foo', 'bar'] },
      } as UserAppChooseWbsItem;
      component.loadAppDataSettings(value);
      expect(component.searchState.matchCase).toBe(true);
      expect(component.searchState.matchWholeWord).toBe(true);
      expect(component.searchState.recentTexts).toEqual(['foo', 'bar']);
    });
  });

  describe('initializeFromWbsHierarchy', () => {
    it('should populate allWbsItems from the wbsHierarchy when initializeFromWbsHierarchy is called', () => {
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test', 2);
      component.initializeFromWbsHierarchy();
      expect(component.allWbsItems.length).toBe(2);
      expect(component.flatWbsItems.length).toBeGreaterThan(0);
    });
  });

  describe('onSearchClear', () => {
    it('should clear search text and hide search results when onSearchClear is called', () => {
      component.searchText = '1';
      component.showingWbsListSearchResults = true;
      component.onSearchClear();
      expect(component.searchText).toBe('');
      expect(component.showingWbsListSearchResults).toBe(false);
    });
  });

  describe('onCancelDialog', () => {
    it('should emit cancelClicked event when onCancelDialog is called', () => {
      const spy = jest.spyOn(component.cancelClicked, 'emit');
      component.onCancelDialog();
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onConfirmDialog', () => {
    it('should emit the selected wbs item id when onConfirmDialog is called with a selected item', () => {
      const spy = jest.spyOn(component.okClicked, 'emit');
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = 'selected-id';
      wbsItem.code = 'some-code';
      component.selectedWbsItem = wbsItem;
      component.selectedWbsItemId = 'selected-id';
      component.onConfirmDialog();
      expect(spy).toHaveBeenCalledWith('selected-id');
    });

    it('should emit empty string when onConfirmDialog is called with an unassigned wbs item', () => {
      const spy = jest.spyOn(component.okClicked, 'emit');
      const wbsItem = new BrowserListWbsItem(); // no code or name = isUnassignedWbsItem
      component.selectedWbsItem = wbsItem;
      component.onConfirmDialog();
      expect(spy).toHaveBeenCalledWith('');
    });
  });

  describe('searchButtonDisabled', () => {
    it('should return false when searchText has content', () => {
      component.searchText = 'concrete';
      expect(component.searchButtonDisabled).toBe(false);
    });

    it('should return true when searchText is empty', () => {
      component.searchText = '';
      expect(component.searchButtonDisabled).toBe(true);
    });

    it('should return true when searchText contains only whitespace', () => {
      component.searchText = '   ';
      expect(component.searchButtonDisabled).toBe(true);
    });
  });

  describe('searchClearButtonDisabled', () => {
    it('should return false when showing search results', () => {
      component.showingWbsListSearchResults = true;
      expect(component.searchClearButtonDisabled).toBe(false);
    });

    it('should return true when not showing search results', () => {
      component.showingWbsListSearchResults = false;
      expect(component.searchClearButtonDisabled).toBe(true);
    });
  });

  describe('confirmButtonDisabled', () => {
    it('should return true when no wbs item is selected', () => {
      component.selectedWbsItem = undefined;
      expect(component.confirmButtonDisabled).toBe(true);
    });

    it('should return false when a wbs item is selected', () => {
      component.selectedWbsItem = new BrowserListWbsItem();
      expect(component.confirmButtonDisabled).toBe(false);
    });
  });

  describe('showSnackbar', () => {
    it('should call snackbarService.show with the provided message when showSnackbar is called', () => {
      const spy = jest.spyOn(component['snackbarService'], 'show');
      component.showSnackbar('item');
      expect(spy).toHaveBeenCalledWith('Choose WbsItem', expect.anything(), 'item', expect.anything());
    });
  });

  describe('dialogKeyUp', () => {
    it('should not cancel dialog when a non-Escape key is pressed, but should cancel when Escape is pressed', () => {
      let eventSpace = { key: KeyboardEventKey.Space } as KeyboardEvent;
      let eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const spy = jest.spyOn(component, 'onCancelDialog');
      component.dialogKeyUp(eventSpace);
      expect(spy).not.toHaveBeenCalled();

      component.dialogKeyUp(eventEscape);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('writeAppDataSettings', () => {
    it('should write AppData Settings', () => {
      // COVERAGE_ONLY
      component.loadAppDataSettings({} as UserAppChooseWbsItem);
      component.writeAppDataSettings();
    });
  });

  describe('parentWbsItemSelection', () => {
    it('should mark parent item as selected and expanded when a matching item is found in flatWbsItems', () => {
      const wbs1 = new WbsItem();
      wbs1.id = '1';
      wbs1.name = 'wbs';
      wbs1.code = 'wbs code';
      const parent = new BrowserListWbsItem(wbs1);
      component.flatWbsItems = [parent];

      component.parentWbsItemSelection('1');

      expect(parent.isSelected).toBe(true);
      expect(parent.isExpanded).toBe(true);
      expect(component.selectedParentWbsItems).toContain(parent);
    });

    it('should do nothing when no matching item is found in flatWbsItems', () => {
      component.flatWbsItems = [];
      const initialParentCount = component.selectedParentWbsItems.length;
      component.parentWbsItemSelection('non-existent-id');
      expect(component.selectedParentWbsItems.length).toBe(initialParentCount);
    });
  });

  describe('onWbsItemClicked', () => {
    it('should call selectedWbsItemChanged and update selectedWbsItem when onWbsItemClicked is called', () => {
      const spy = jest.spyOn(component, 'selectedWbsItemChanged');
      const browserListWbsItem = new BrowserListWbsItem();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test');
      component.onWbsItemClicked(browserListWbsItem);
      expect(spy).toHaveBeenCalledWith(browserListWbsItem);
      expect(component.selectedWbsItem).toBe(browserListWbsItem);
    });
  });

  describe('onWbsItemDoubleClicked', () => {
    it('should update selectedWbsItem and emit okClicked with the item id when onWbsItemDoubleClicked is called', () => {
      const spy = jest.spyOn(component.okClicked, 'emit');
      const wbsItem = new WbsItem();
      wbsItem.id = 'double-clicked-id';
      wbsItem.code = 'test-code';
      wbsItem.name = 'test-name';
      const browserListWbsItem = new BrowserListWbsItem(wbsItem);
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy('test');
      component.onWbsItemDoubleClicked(browserListWbsItem);
      expect(spy).toHaveBeenCalledWith('double-clicked-id');
      expect(component.selectedWbsItem).toBe(browserListWbsItem);
    });
  });

  describe('onSearchedTextChanged', () => {
    it('should call searchState.onSearchedTextChanged and onSearchGo when onSearchedTextChanged is called with text', () => {
      const spy = jest.spyOn(component.searchState, 'onSearchedTextChanged');
      const spy2 = jest.spyOn(component, 'onSearchGo');
      component.onSearchedTextChanged('1');
      expect(spy).toHaveBeenCalledWith('1');
      expect(spy2).toHaveBeenCalled();
    });

    it('should call searchState.onSearchedTextChanged and onSearchClearwhen onSearchedTextChanged is called with empty', () => {
      const spy = jest.spyOn(component.searchState, 'onSearchedTextChanged');
      const spy2 = jest.spyOn(component, 'onSearchClear');
      component.onSearchedTextChanged('');
      expect(spy).toHaveBeenCalledWith('');
      expect(spy2).toHaveBeenCalled();
    });
  });

  describe('onSearchEnterPressed', () => {
    it('should call onSearchedTextChanged and onSearchGo when onSearchEnterPressed', () => {
      const spy = jest.spyOn(component.searchState, 'onSearchedTextChanged');
      component.onSearchEnterPressed('1');
      expect(spy).toHaveBeenCalledWith('1');
    });
  });

  describe('onSearchMatchCaseClicked', () => {
    it('should call searchState.onSearchMatchCaseClicked and onSearchGo when onSearchMatchCaseClicked', () => {
      const spy = jest.spyOn(component.searchState, 'onMatchCaseClicked');
      const spy2 = jest.spyOn(component, 'onSearchGo');
      component.onSearchMatchCaseClicked();
      expect(spy).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
    });
  });

  describe('onSearchMatchWholeWordClicked', () => {
    it('should call searchState.onSearchMatchWholeWordClicked and onSearchGo when onSearchMatchWholeWordClicked', () => {
      const spy = jest.spyOn(component.searchState, 'onMatchWholeWordClicked');
      const spy2 = jest.spyOn(component, 'onSearchGo');
      component.onSearchMatchWholeWordClicked();
      expect(spy).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
    });
  });

  describe('general', () => {
    it('should display matching wbs items in search results when onSearchGo is called with a matching term', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('code test');
      const lowestWbsType = wbsHierarchy.wbsTypes.last();
      const wbs = new WbsItem();
      wbs.id = '1';
      wbs.name = 'code_test';
      wbs.code = 'code test';

      lowestWbsType.wbsItems = [wbs];

      component.wbsHierarchy = wbsHierarchy;
      component.wbsHierarchyId = '1';

      component.flatWbsItems = lowestWbsType.wbsItems.map((w) => new BrowserListWbsItem(w));
      component.searchText = 'code';

      component.onSearchGo();
      expect(component.showingWbsListSearchResults).toBe(true);
      expect(component.searchState.recentTexts).toContain('code');

      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = '1';
      wbsItem.wbsItemDto.workBreakDownTypeId = '2';
      wbsItem.wbsItemDto.parentWorkBreakDownId = undefined;
      component.onWbsItemClicked(wbsItem);
      expect(wbsItem.wbsItemDto.parentWorkBreakDownId).toBeUndefined();
      expect(component.selectedWbsItem).toBe(wbsItem);

      const wbsItem1 = new BrowserListWbsItem();
      wbsItem1.id = '2';
      wbsItem1.wbsItemDto.workBreakDownTypeId = '3';
      wbsItem1.wbsItemDto.parentWorkBreakDownId = '1';

      component.selectedParentWbsItems = [new BrowserListWbsItem()];
      component.selectedParentWbsItems[0].isSelected = false;

      component.selectedWbsItem = new BrowserListWbsItem();
      component.selectedWbsItem.code = 'Wbs 1';

      component.onWbsItemClicked(wbsItem1);
      expect(component.selectedWbsItem).toBeDefined();
    });

    it('should assign correct level numbers to child wbs items when buildChildWbsItems is called', () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = '001';
      wbsItemDto.code = '111';

      let wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      let wbsItemList = [];
      wbsItemList.push(wbsItem);

      wbsItemDto.id = '002';
      wbsItemDto.code = '222';

      wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      let parentWbs = new BrowserListWbsItem();
      parentWbs.id = '1';
      parentWbs.levelNumber = 2;

      wbsItem.wbsItemDto.parentWorkBreakDownId = '1';

      wbsItemList.push(wbsItem);
      component.wbsItemsBrowser.buildChildWbsItems(wbsItemList, parentWbs);
      expect(wbsItemList[0].levelNumber).toEqual(parentWbs.levelNumber + 1);
      expect(wbsItemList[1].levelNumber).toEqual(parentWbs.levelNumber + 1);
    });

    it('should filter search results by match case when searchWbsItems is called with matchCase enabled', () => {
      let children = [
        new BrowserListWbsItem(new WbsItem({ id: 'test1', code: 'test1-code', name: 'test1-name' } as WbsItemDto)),
        new BrowserListWbsItem(new WbsItem({ id: 'test2', code: 'test2-code', name: 'test2-name' } as WbsItemDto)),
      ];
      let wbs = new BrowserListWbsItem(
        new WbsItem({ id: 'test0', code: 'test0-code', name: 'test0-name' } as WbsItemDto)
      );
      wbs.children = children;

      component.flatWbsItems = [wbs];
      component.wbsItemsBrowser.flatWbsItems = [wbs];
      component.wbsItemsBrowser.hierWbsItems = [wbs];
      let searchState = new SearchState();
      searchState.searchInputText = 'Test';
      searchState.matchCase = true;
      let result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(result.length).toBe(0);

      searchState.searchInputText = 'test';
      result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(2);

      searchState.searchInputText = 'test1';
      result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(1);
      expect(result.length).toBeGreaterThan(0);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
