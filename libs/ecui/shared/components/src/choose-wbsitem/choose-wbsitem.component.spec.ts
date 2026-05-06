import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { of } from 'rxjs';
import {
  WbsItemDto,
  WbsLoadSaveService,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UserAppChooseWbsItem, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { KeyboardEventKey, SearchState, UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsHierarchy, WbsItem, BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ChooseWbsItemComponent } from './choose-wbsitem.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { SimpleChange, provideZoneChangeDetection } from '@angular/core';

describe("ChooseWbsItemComponent", () => {
  let component: ChooseWbsItemComponent;
  let fixture: ComponentFixture<ChooseWbsItemComponent>;

  beforeEach(async() => {
    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of({ search: { recentTexts: ["concrete"], matchCase: false, matchWholeWord: false }});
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
            availableLangs: ["en"],
            defaultLang: "en",
          }
        }),
      ],
      declarations: [
        ChooseWbsItemComponent,
        EstimateClItemRowComponent,
        EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent
      ],
      providers: [
        { provide: Store },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        WbsLoadSaveServiceStub.provide(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChooseWbsItemComponent);
    component = fixture.componentInstance;
  });

  describe("component creation", () => {
    it("should create", () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe("ngOnInit", () => {
    it("should check ngOnInit - ", () => {
      const spy = spyOn(component, "loadAppDataSettings").and.callThrough();
      component.ngOnInit();
      expect(spy).toHaveBeenCalled();
      expect(component.searchState.recentTexts.length).toBeTruthy();
    });
  });

  describe("ngOnChanges", () => {
    it("should check ngOnChanges - ", () => {
      const spy = spyOn(component, "init").and.callThrough();
      component.ngOnChanges(undefined);
      expect(spy).not.toHaveBeenCalled();
      component.ngOnChanges({ });
      expect(spy).not.toHaveBeenCalled();
      component.ngOnChanges({ something: {} as SimpleChange});
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("wbsLoadSaveSetup", () => {
    it("should wbsHierarchyUpdated$", () => {
      const spy = spyOn(component, "wbsHierarchyChangeNotified").and.callThrough();
      component.wbsHierarchy = new WbsHierarchy();
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = {wbsHierarchy: component.wbsHierarchy, patch: new JsonPatch()};
      update.patch.replace("name", "hello");

      spyOnProperty(wbsLoadSaveStub, "wbsHierarchyUpdated$", "get").and.returnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });

    it("should wbsTypeUpdated$", () => {
      const spy = spyOn(component, "wbsTypeChangeNotified").and.callThrough();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = {wbsType: component.wbsHierarchy.wbsTypes[0], patch: new JsonPatch()};
      update.patch.replace("name", "hello");

      spyOnProperty(wbsLoadSaveStub, "wbsTypeUpdated$", "get").and.returnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });

    it("should wbsItemUpdated$", () => {
      const spy = spyOn(component, "wbsItemChangeNotified").and.callThrough();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const update = {wbsItem: component.wbsHierarchy.wbsTypes[0].wbsItems[0], patch: new JsonPatch()};
      update.patch.replace("name", "hello");

      spyOnProperty(wbsLoadSaveStub, "wbsItemUpdated$", "get").and.returnValue(of(update) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });

    it("should wbsHierarchyDeleted$", () => {
      const spy = spyOn(component, "wbsHierarchyChangeNotified").and.callThrough();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deletedId = component.wbsHierarchy.id;

      spyOnProperty(wbsLoadSaveStub, "wbsHierarchyDeleted$", "get").and.returnValue(of(deletedId) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });

    it("should wbsItemDeleted$", () => {
      const spy = spyOn(component, "wbsItemChangeNotified").and.callThrough();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const deleted = { wbsTypeId: component.wbsHierarchy.wbsTypes[0].id, wbsItemId: component.wbsHierarchy.wbsTypes[0].wbsItems[0].id };

      spyOnProperty(wbsLoadSaveStub, "wbsItemDeleted$", "get").and.returnValue(of(deleted) as any);
      component.wbsLoadSaveSetup();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("initSucceeded", () => {
    it("should initSucceeded", () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      component.loading = true;
      component.initSucceeded(wbsHierarchy);
      expect(component.loading).toBe(false);
    });
  });

  describe("initFailed", () => {
    it("should initFailed", () => {
      component.loading = true;
      component.initFailed({error: {}} as HttpErrorResponse);
      expect(component.loading).toBe(false);
    });
  });

  describe("loadAppDataSettings", () => {
    it("should loadAppDataSettings", () => {
      const value = {} as UserAppChooseWbsItem;
      component.searchState.matchCase = true;
      component.loadAppDataSettings(value);
      expect(component.searchState.matchCase).toBeFalsy();
    });
  });

  describe("initializeFromWbsHierarchy", () => {
    it("should initializeFromWbsHierarchy", () => {
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test", 2);
      component.initializeFromWbsHierarchy();
      expect(component.allWbsItems.length).toBe(2);
    });
  });

  describe("onSearchClear", () => {
    it("should clear search text", () => {
      component.searchText = "1";
      component.showingWbsListSearchResults = true;
      component.onSearchClear();
      expect(component.searchText).toBe("");
      expect(component.showingWbsListSearchResults ).toBe(false);
    });
  });

  describe("onCancelDialog", () => {
    it("should onCancelDialog", () => {
      const spy = spyOn(component.cancelClicked, "emit");
      component.onCancelDialog();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("onConfirmDialog", () => {
    it("should onConfirmDialog", () => {
      const spy = spyOn(component.okClicked, "emit");
      component.onConfirmDialog();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("searchButtonDisabled", () => {
    it("should searchButtonDisabled", () => {
      component.searchText = "concrete";
      expect(component.searchButtonDisabled).toBe(false);
    });
  });

  describe("searchClearButtonDisabled", () => {
    it("should searchClearButtonDisabled", () => {
      component.showingWbsListSearchResults = true;
      expect(component.searchClearButtonDisabled).toBe(false);
    });
  });

  describe("confirmButtonDisabled", () => {
    it("should confirmButtonDisabled", () => {
      component.selectedWbsItem = undefined;
      expect(component.confirmButtonDisabled).toBe(true);
    });
  });

  describe("showSnackbar", () => {
    it("should showSnackbar", () => {
      const spy = spyOn(component["snackbarService"], "show");
      component.showSnackbar("item");
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("dialogKeyUp", () => {
    it("should dialogKeyUp", () => {
      let eventSpace = { key: KeyboardEventKey.Space } as KeyboardEvent;
      let eventEscape = { key: KeyboardEventKey.Escape } as KeyboardEvent;
      const spy = spyOn(component, "onCancelDialog");
      component.dialogKeyUp(eventSpace);
      expect(spy).not.toHaveBeenCalled();

      component.dialogKeyUp(eventEscape);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("writeAppDataSettings", () => {
    it("should write AppData Settings", () => { // COVERAGE_ONLY
      component.loadAppDataSettings({} as UserAppChooseWbsItem);
      component.writeAppDataSettings();
    });
  });

  describe("parentWbsItemSelection", () => {
    it("should get parent WbsItem Selection", () => {
      const wbs = new BrowserListWbsItem();
      wbs.id = "1";
      component.parentWbsItemSelection("11");

      wbs.wbsItemDto.parentWorkBreakDownId = "1";

      const wbs1 = new WbsItem();
      wbs1.id = "1";
      wbs1.name = "wbs";
      wbs1.code = "wbs code";
      wbs1.wbsItemDto.parentWorkBreakDownId = "11";
      component.flatWbsItems.push(new BrowserListWbsItem(wbs1));
      component.parentWbsItemSelection("1");

      component.flatWbsItems = [];
      component.parentWbsItemSelection("1");
      expect(wbs.isSelected).toBeFalsy();
      expect(wbs.isExpanded).toBeFalsy();
    });
  });

  describe("onWbsItemClicked", () => {
    it("should onWbsItemClicked", () => {
      const spy = spyOn(component, "selectedWbsItemChanged");

      let browserListWbsItem = new BrowserListWbsItem();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test");
      component.onWbsItemClicked(browserListWbsItem);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("onWbsItemDoubleClicked", () => {
    it("should onWbsItemDoubleClicked", () => {
      const spy = spyOn(component.okClicked, "emit");
      let browserListWbsItem = new BrowserListWbsItem();
      component.wbsHierarchy = WbsHierarchy.createSimpleHierarchy("test");
      component.onWbsItemDoubleClicked(browserListWbsItem);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe("general", () => {
    it("should check onSearch - ", () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy("code test");
      const lowestWbsType = wbsHierarchy.wbsTypes.last();
      const wbs = new WbsItem();
      wbs.id = "1";
      wbs.name = "code_test";
      wbs.code = "code test";

      lowestWbsType.wbsItems = [wbs];

      component.wbsHierarchy = wbsHierarchy;
      component.wbsHierarchyId = "1";

      component.flatWbsItems = lowestWbsType.wbsItems.map((w) => new BrowserListWbsItem(w));
      component.searchText = "code";

      component.onSearchGo();
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = "1";
      wbsItem.wbsItemDto.workBreakDownTypeId = "2";
      wbsItem.wbsItemDto.parentWorkBreakDownId = undefined;
      component.onWbsItemClicked(wbsItem);
      expect(wbsItem.wbsItemDto.parentWorkBreakDownId).toBeUndefined();

      const wbsItem1 = new BrowserListWbsItem();
      wbsItem1.id = "2";
      wbsItem1.wbsItemDto.workBreakDownTypeId = "3";
      wbsItem1.wbsItemDto.parentWorkBreakDownId = "1";

      component.selectedParentWbsItems = [new BrowserListWbsItem()];
      component.selectedParentWbsItems[0].isSelected = false;

      component.selectedWbsItem = new BrowserListWbsItem();
      component.selectedWbsItem.code = "Wbs 1";

      component.onWbsItemClicked(wbsItem1);
      expect(component.selectedWbsItem).toBeDefined();
    });

    it("should form wbses", () => {
      let wbsItemDto = new WbsItemDto();
      wbsItemDto.id = "001";
      wbsItemDto.code = "111";

      let wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = "1";

      let wbsItemList = [];
      wbsItemList.push(wbsItem);

      wbsItemDto.id = "002";
      wbsItemDto.code = "222";

      wbsItem = new BrowserListWbsItem(new WbsItem(wbsItemDto));
      wbsItem.wbsItemDto.parentWorkBreakDownId = "1";

      let parentWbs = new BrowserListWbsItem();
      parentWbs.id = "1";
      parentWbs.levelNumber = 2;

      wbsItem.wbsItemDto.parentWorkBreakDownId = "1";

      wbsItemList.push(wbsItem);
      component.wbsItemsBrowser.buildChildWbsItems(wbsItemList, parentWbs);
      expect(wbsItemList[0].levelNumber).toEqual(parentWbs.levelNumber + 1);
    });

    it("should searchWbsItem", () => {
      let children = [
        new BrowserListWbsItem(new WbsItem({id: "test1", code: "test1-code", name: "test1-name"} as WbsItemDto)),
        new BrowserListWbsItem(new WbsItem({id: "test2", code: "test2-code", name: "test2-name"} as WbsItemDto))
      ];
      let wbs = new BrowserListWbsItem(new WbsItem({id: "test0", code: "test0-code", name: "test0-name"} as WbsItemDto));
      wbs.children = children;

      component.flatWbsItems = [wbs];
      component.wbsItemsBrowser.flatWbsItems = [wbs];
      component.wbsItemsBrowser.hierWbsItems = [wbs];
      let searchState = new SearchState();
      searchState.searchInputText = "Test";
      searchState.matchCase = true;
      let result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(result.length).toBe(0);

      searchState.searchInputText = "test";
      result = component.wbsItemsBrowser.searchWbsItems(searchState);

      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(2);

      searchState.searchInputText = "test1";
      result = component.wbsItemsBrowser.searchWbsItems(searchState);
      expect(component.wbsItemsBrowser.displayedWbsItems[0].children.length).toBe(1);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
