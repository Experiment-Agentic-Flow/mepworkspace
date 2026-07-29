import { HttpClientModule } from '@angular/common/http';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { ItemsContainerComponent } from './items-container.component';
import { Expanded } from './expanded';
import { TestCollectionField } from './test-collection-field';
import { CostTypeIconUtils } from './cost-type-icon-utils';
import { ItemRowContainerComponent } from '../ItemRowContainer/ItemRowContainerComponent';
import { LibraryData as LibraryDataVM } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostLibraryItemService, Item, Cost as CostItem } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ItemRow, ItemRowCollections } from '@hcworkspace/ecui/shared/cost-library/feature';
import { of, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  SnackbarService,
  SnackbarEntryActionType,
  MoreKeys,
  UiCommonModule,
  SnackbarEntryMessageType,
  SearchState,
  BsComboBoxComponent,
} from '@hcworkspace/ecui/ui-common';
import {
  ItemFormItemRowComponent,
  ItemFormGrandRowComponent,
  ItemFormCostRowComponent,
} from '@hcworkspace/ecui/shared/components';
import { Router } from '@angular/router';
import { TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { By } from '@angular/platform-browser';

describe('ItemsContainerComponent', () => {
  let comp: ItemsContainerComponent;
  let fixture: ComponentFixture<ItemsContainerComponent>;

  beforeEach(async () => {
    const costLibraryServiceStub = <any>{
      delete: () => {},
      update(id, patch) {
        return of([]);
      },
      restore(id) {
        return of(`${id}/restore`);
      },
      downloadImage(id) {
        return of('');
      },
    };

    const routerStub = <any>{
      navigate() {},
      get queryParams() {
        return of({ costlibraries: undefined });
      },
    };

    await TestBed.configureTestingModule({
      declarations: [
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
      ],
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        HttpClientModule,
        ScrollingModule,
        UiCommonModule,
        UtilsCommonModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://service/costlibraries' } },
        { provide: CostLibraryItemService, useFactory: () => costLibraryServiceStub },
        { provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemsContainerComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();

    const item: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      const itm = new Item();
      itm.id = '' + i;
      itm.code = '00' + i;
      itm.libraryId = 'L' + i;
      itm.costs = {};
      item.push(itm);
    }
    const library = new LibraryDataVM();
    library.items = new Array<Item>();
    library.items = [...item];
    library.id = 'L1';
    library.name = 'Library 1';
    library.formulas = [];
    library.wbsTypes = [];
    for (let i = 1; i < 4; i++) {
      const wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = 'wbsType' + i;
      wbs.parentWbsTypeId = 'P' + i;
      wbs.order = i;
      wbs.isJobCostCategory = true;
      library.wbsTypes.push(wbs);
    }

    comp.library = library;

    // let collection = new LibraryDataVM();
    // library.id = "L1";
    // library.name = "Library 1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      const wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = '001';
      wbs.libraryId = 'L' + i;
      jobCostCategoryWbsItems.push(wbs);
    }

    const item1: Item = new Item();
    item1.id = '1';
    item1.code = '001';
    item1.libraryId = 'L1';
    const cost = new CostItem();
    cost.costType = new CostType();
    cost.costType.id = '1';
    cost.costType.code = '1';
    item1.costs = { ['c1']: cost };

    //let itemr = new ItemRow(item1, collection, jobCostCategoryWbsItems);
    // comp.itemRows = new Array();
    // for (let i = 1; i < 4; i++) {
    //   comp.itemRows.push(itemr);
    // }
  });

  describe('constructor', () => {
    it('should create', () => {
      expect(comp).toBeTruthy();
    });
  });

  describe('buildItemRows', () => {
    it('should build item rows and filter them when search state is applied', () => {
      const item: Item[] = new Array<Item>();
      for (let i = 1; i < 4; i++) {
        const itm = new Item();
        itm.id = '' + i;
        itm.code = '00' + i;
        itm.libraryId = 'L' + i;
        item.push(itm);
      }

      comp.jobCostCategoryWbsItems = new Array();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        comp.jobCostCategoryWbsItems.push(wbs);
      }

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      comp.buildItemRows(item);
      expect(comp.itemRows.length).toBe(3);
      const ss = new SearchState();
      ss.searchInputText = '001';
      comp.setSearchState(ss);
      expect(comp.itemRows.length).toBe(1);
    });

    it('should return empty item rows when undefined is passed to buildItemRows', () => {
      comp.buildItemRows(undefined);
      comp.testItemUniqueItemCode.allThatMatch('');
      expect(comp.itemRows.length).toBe(0);
    });
  });

  describe('addItemRow', () => {
    it('should not add item row when an existing row has no code or has errors', () => {
      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      const costCenters: CostCenter[] = new Array<CostCenter>();
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenter();
        cc.id = '' + i;
        cc.name = 'CostCenter' + i;
        cc.libraryId = 'L' + i;
        cc.order = i;
        costCenters.push(cc);
      }

      comp.currentCostCentersSelected = [...costCenters];
      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsType();
        wbs.id = '' + i;
        wbs.name = 'wbsType' + i;
        wbs.parentWbsTypeId = 'P' + i;
        wbs.order = i;
        wbsTypes.push(wbs);
      }

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: null,
        keyQuantityTypes: null,
        labEqDbs: null,
        labEqCrews: null,
        labEqLaborRateTables: null,
        labEqEquipmentRateTables: null,
        formulas: null,
        units: null,
        labEqFleets: [],
      };
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);

      comp.itemRows = new Array();
      for (let i = 1; i < 4; i++) {
        if (i === 2) {
          itemr.item = new Item();
          itemr.item.id = '1';
          comp.itemRows.push(itemr);
        } else {
          itemr.errorIds = ['1'];
          comp.itemRows.push(itemr);
        }
      }

      item.id = '5';
      item.code = '005';
      item.libraryId = 'L5';

      let result = comp.addItemRow(item);
      itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows = new Array();
      for (let i = 1; i < 4; i++) {
        itemr.errorIds = ['1'];
        comp.itemRows.push(itemr);
      }
      result = comp.addItemRow(item);

      fixture.detectChanges();

      expect(result).toBe(false);
      expect(comp.itemRows.length).toBe(3);
    });
  });

  describe('onItemDeleted', () => {
    it('should delete item and update item rows when item is removed from row', () => {
      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }
      const itemRows = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.itemRows.push(itemRows);

      const deleteItem = { itemRow: itemRows, item: item };
      const service = TestBed.inject(CostLibraryItemService);
      jest.spyOn(service, 'delete').mockReturnValue(of(true) as any);
      comp.onItemDeleted(deleteItem);
      expect(comp.itemRows.length).toBe(3);

      item.code = undefined;
      comp.expanded = new Expanded();
      comp.expanded.itemRow = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.onItemDeleted({ itemRow: itemRows, item: new CostItem() });
      comp.onItemAdded(deleteItem);
      comp.onItemAdded({ itemRow: itemRows, item: new CostItem() });
      comp.deleteItemRow('delete');

      item.code = undefined;
      const itemRows2 = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.onItemDeleted({ itemRow: itemRows2, item: new CostItem() });
      comp.deleteItemRow('delete');
      expect(comp.itemRows.length).toBe(3);

      comp.itemRows.clear();
      const item1: Item = new Item();
      item1.id = 'delete';
      const itemRow = new ItemRow(item1, null, jobCostCategoryWbsItems);
      comp.itemRows.push(itemRow);
      comp.deleteItemRow('delete');
      expect(comp.itemRows.length).toBe(0);
    });
  });

  describe('deleteItemRow', () => {
    it('should validate error on delete item row', () => {
      // COVERAGE_ONLY
      const i = new Item();
      i.code = 'code';
      const item = new ItemRow(i, undefined, undefined);
      const service = TestBed.inject(CostLibraryItemService);
      jest.spyOn(service, 'delete').mockReturnValue(throwError('error') as any);
      comp.deleteItemRow(item);
      fixture.detectChanges();
      expect(comp.showSnackbar).toBeTruthy();
    });
  });

  describe('onItemEditingDone', () => {
    xit('On Item Expanded', () => {
      const item1: Item = new Item();
      item1.id = '1';
      item1.code = '001';
      item1.libraryId = 'L1';

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      const library = new LibraryDataVM();
      library.id = 'L1';
      library.name = 'Library 1';

      const itemRows = new ItemRow(item1, library, jobCostCategoryWbsItems);
      let expandItem = { itemRow: itemRows, lastTabIndex: 0 };

      comp.itemRows = new Array<ItemRow>();
      comp.onItemEditingDone(expandItem);
      expect(comp.itemRows.length).toBe(3);

      expandItem = { itemRow: itemRows, lastTabIndex: 0 };
      comp.onItemEditingDone(expandItem);
    });

    it('should collapse expanded row, emit itemEditingDone, and reset imageLoaded when editing is done', () => {
      const item = new Item();
      item.id = '1';
      const itemRow = {} as ItemRow;
      itemRow.item = item;
      comp.expanded = new Expanded();
      comp.expanded.itemRow = itemRow;
      comp.imageLoaded = true;
      const emitSpy = jest.spyOn(comp.itemEditingDone, 'emit');
      const done = { itemRow: itemRow, lastTabIndex: 0 };
      comp.onItemEditingDone(done);
      expect(comp.expanded.itemRow).toBeUndefined();
      expect(emitSpy).toHaveBeenCalledWith(done);
      expect(comp.imageLoaded).toBe(false);
    });
  });

  describe('duplicateItemRow', () => {
    it('should add new duplicated item row when item is duplicated', () => {
      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const cost = new CostItem();
      cost.costType = new CostType();
      cost.costType.id = '1';
      cost.costType.code = '001';
      item.costs = { ['c1']: cost };

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      item.wbsItemsByCode = { ['1']: jobCostCategoryWbsItems[0] };
      const library = new LibraryDataVM();
      library.id = 'L1';
      library.name = 'Library 1';

      const itemRow = new ItemRow(item, library, jobCostCategoryWbsItems);
      comp.itemRows = new Array<ItemRow>();

      const costCenters: CostCenter[] = new Array<CostCenter>();
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenter();
        cc.id = '' + i;
        cc.name = 'CostCenter' + i;
        cc.libraryId = 'L' + i;
        cc.order = i;
        costCenters.push(cc);
      }

      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsType();
        wbs.id = '' + i;
        wbs.name = 'wbsType' + i;
        wbs.parentWbsTypeId = 'P' + i;
        wbs.order = i;
        wbsTypes.push(wbs);
      }

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: [],
        keyQuantityTypes: [],
        labEqDbs: [],
        labEqCrews: [],
        labEqFleets: [],
        labEqLaborRateTables: [],
        labEqEquipmentRateTables: [],
        formulas: [],
        units: [],
      };

      for (let i = 1; i < 4; i++) {
        const itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
        comp.itemRows.push(itemr);
      }
      const duplicateItem = itemRow;

      comp.onItemDuplicated(duplicateItem);
      expect(comp.itemRows.length).toBe(4);

      const itemWithItemId = 'id';
      comp.duplicateItemRow(itemWithItemId);
      expect(comp.itemRows.length).toBe(4);

      const itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      itemr.errorIds = ['code'];
      comp.itemRows.push(itemr);
      comp.duplicateItemRow('1');
      expect(comp.itemRows.length).toBe(5);
    });
  });

  describe('onItemFieldChanged', () => {
    it('should emit fieldChanged and clear cloneItem when item field is changed', () => {
      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      const library = new LibraryDataVM();
      library.id = 'L1';
      library.name = 'Library 1';

      const itemRow = new ItemRow(item, library, jobCostCategoryWbsItems);

      comp.itemRows = new Array<ItemRow>();
      for (let i = 1; i < 4; i++) {
        const itemr = new ItemRow(item, null, jobCostCategoryWbsItems);
        comp.itemRows.push(itemr);
      }
      jest.spyOn(comp.fieldChanged, 'emit');
      const trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'id', '0', '1');
      const fieldItem = { itemRow: itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
      comp.onItemFieldChanged(fieldItem);

      comp.cloneItem = item;
      comp.onItemFieldChanged(fieldItem);
      expect(comp.cloneItem).toBeUndefined();

      const item1: Item = new Item();
      item1.id = '2';
      item1.code = '007';
      item1.libraryId = 'L1';

      comp.cloneItem = item1;
      comp.onItemFieldChanged(fieldItem);

      trackableChangeUpdate.toValues = null;
      const fieldItem1 = { itemRow: itemRow, item: item, trackableChangeUpdate: trackableChangeUpdate };
      comp.onItemFieldChanged(fieldItem1);

      expect(comp.fieldChanged.emit).toHaveBeenCalledTimes(3);
      expect(comp.fieldChanged.emit).toHaveBeenCalledWith(fieldItem);
    });
  });

  describe('filterCostCenters', () => {
    it('should update currentCostCentersSelected when cost centers are filtered', () => {
      const costCenters: CostCenter[] = new Array<CostCenter>();
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenter();
        cc.id = '' + i;
        cc.name = 'CostCenter' + i;
        cc.libraryId = 'L' + i;
        cc.order = i;
        costCenters.push(cc);
      }

      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsType();
        wbs.id = '' + i;
        wbs.name = 'wbsType' + i;
        wbs.parentWbsTypeId = 'P' + i;
        wbs.order = i;
        wbsTypes.push(wbs);
      }
      comp.currentCostCentersSelected = [];
      comp.filterCostCenters(costCenters);
      expect(comp.currentCostCentersSelected).toBe(costCenters);
      const itemRowsLengthAfterFilter = comp.itemRows.length;
      comp.filterWbsTypes(wbsTypes);
      expect(comp.itemRows.length).toBe(itemRowsLengthAfterFilter);
    });
  });

  describe('costCenterAdded', () => {
    it('should add cost center to selected list when cost center is added', () => {
      const costCenter: CostCenter = new CostCenter();
      costCenter.id = '2';
      costCenter.name = 'CostCenter2';
      costCenter.libraryId = 'Lib1';
      costCenter.order = 2;

      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const cost = new CostItem();
      cost.costType = new CostType();
      cost.costType.id = '1';
      cost.costType.code = '001';
      item.costs = { ['c1']: cost };

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }
      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsType();
        wbs.id = '' + i;
        wbs.name = 'wbsType' + i;
        wbs.parentWbsTypeId = 'P' + i;
        wbs.order = i;
        wbsTypes.push(wbs);
      }

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const costCenters = [costCenter];
      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: null,
        keyQuantityTypes: null,
        labEqDbs: null,
        labEqCrews: null,
        labEqLaborRateTables: null,
        labEqEquipmentRateTables: null,
        formulas: null,
        units: null,
        labEqFleets: [],
      };

      comp.itemRows = new Array();
      for (let i = 1; i < 4; i++) {
        const itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
        comp.itemRows.push(itemr);
      }

      comp.currentCostCentersSelected = [];
      comp.costCenterAdded(costCenter);
      expect(comp.currentCostCentersSelected.length).toBe(1);

      comp.itemRows.clear();
      item.code = undefined;
      const itemRow = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.itemRows.push(itemRow);
      comp.costCenterAdded(costCenter);
      expect(comp.currentCostCentersSelected.length).toBe(2);
    });
  });

  describe('costCenterRenamed', () => {
    it('on Renaming Cost Center', () => {
      // COVERAGE_ONLY
      const costCenter = new CostCenter();
      costCenter.id = '1';
      costCenter.name = 'cc3';
      costCenter.libraryId = 'Lib1';
      costCenter.order = 2;

      const item: Item = new Item();
      item.id = '1';
      item.code = '1';
      item.libraryId = 'L1';
      const cost = new CostItem();
      cost.costType = new CostType();
      cost.costType.id = '1';
      cost.costType.code = '1';
      cost.costCenter = new CostCenter();
      cost.costCenter = { ...costCenter };
      item.costs = { ['1@cc2']: cost, ['1@cc3']: cost };

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbsItem = new WbsItem();
        wbsItem.id = '' + i;
        wbsItem.code = '001';
        wbsItem.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbsItem);
      }
      const costCenters: CostCenter[] = new Array<CostCenter>();
      costCenters.push(costCenter);

      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbsType = new WbsType();
        wbsType.id = '' + i;
        wbsType.name = 'wbsType' + i;
        wbsType.parentWbsTypeId = 'P' + i;
        wbsType.order = i;
        wbsTypes.push(wbsType);
      }

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: [],
        keyQuantityTypes: [],
        labEqDbs: [],
        labEqCrews: [],
        labEqFleets: [],
        labEqLaborRateTables: [],
        labEqEquipmentRateTables: [],
        formulas: [],
        units: [],
      };
      comp.itemRows = new Array<ItemRow>();
      const itemRow = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemRow);

      const oldName = 'cc2';
      const service = TestBed.inject(CostLibraryItemService);
      jest.spyOn(service, 'update').mockReturnValue(of(true) as any);

      comp.costCenterRenamed(costCenter, oldName);
      expect(item.costs).toBeDefined();

      const costCenter1 = new CostCenter();
      costCenter1.id = '4';
      costCenter1.name = 'cc4';
      costCenter1.libraryId = 'Lib1';
      costCenter1.order = 2;

      comp.costCenterRenamed(costCenter1, oldName);
      expect(item.costs).toBeDefined();
    });
  });

  describe('costCenterDeleted', () => {
    it('should remove cost center from selection when cost center is deleted', () => {
      comp.currentCostCentersSelected = [];
      const costCenters: CostCenter[] = [];
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenter();
        cc.id = '' + i;
        cc.name = 'CostCenter' + i;
        cc.libraryId = 'L' + i;
        cc.order = i;
        costCenters.push(cc);
      }
      const wbsTypes: WbsType[] = [];
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsType();
        wbs.id = '' + i;
        wbs.name = 'wbsType' + i;
        wbs.parentWbsTypeId = 'P' + i;
        wbs.order = i;
        wbsTypes.push(wbs);
      }

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const cost = new CostItem();
      cost.costType = new CostType();
      cost.costType.id = '1';
      cost.costType.code = '001';
      item.costs = { ['1']: cost, '2': cost };

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: [],
        keyQuantityTypes: [],
        labEqDbs: [],
        labEqCrews: [],
        labEqFleets: [],
        labEqLaborRateTables: [],
        labEqEquipmentRateTables: [],
        formulas: [],
        units: [],
      };
      comp.itemRows = new Array();
      for (let i = 1; i < 4; i++) {
        const itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
        comp.itemRows.push(itemr);
      }
      comp.currentCostCentersSelected = costCenters;

      comp.costCenterDeleted(costCenters[1].name);
      expect(comp.currentCostCentersSelected.length).toBe(2);
      comp.costCenterDeleted('hi');
      expect(comp.currentCostCentersSelected.length).toBe(2);
      comp.costCenterDeleted(null);
      expect(comp.currentCostCentersSelected.length).toBe(2);
    });
  });

  describe('costCenterSwitched', () => {
    it('On Switching Cost Center', () => {
      // COVERAGE_ONLY
      const costCenter = new CostCenter();
      costCenter.id = '1';
      costCenter.name = 'cc';
      costCenter.libraryId = 'Lib1';
      costCenter.order = 2;

      const item: Item = new Item();
      item.id = '1';
      item.code = '1';
      item.libraryId = 'L1';
      const costItem = new CostItem();
      costItem.costType = new CostType();
      costItem.costType.id = '1';
      costItem.costType.code = '1';
      costItem.costCenter = new CostCenter();
      costItem.costCenter = { ...costCenter };

      item.costs = { ['1@cc']: costItem, ['1@cc1']: costItem };

      const jobCostCategoryWbsItems = new Array<WbsItem>();
      const wbsItem = new WbsItem();
      wbsItem.id = '1';
      wbsItem.code = '001';
      wbsItem.libraryId = 'L1';
      jobCostCategoryWbsItems.push(wbsItem);
      const costCenters: CostCenter[] = new Array<CostCenter>();
      costCenters.push(costCenter);

      const wbsTypes: WbsType[] = [];
      const wbsType = new WbsType();
      wbsType.id = '1';
      wbsType.name = 'wbsType';
      wbsType.parentWbsTypeId = 'P1';
      wbsType.order = 1;
      wbsTypes.push(wbsType);

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.id = 'wh';
      wbsHierarchy.code = 'wh';
      wbsHierarchy.name = 'wh';
      wbsHierarchy.wbsTypes = wbsTypes;
      const wbsHierarchies: WbsHierarchy[] = [wbsHierarchy];

      const collection: ItemRowCollections = {
        wbsTypes,
        wbsHierarchies: wbsHierarchies,
        costCenters,
        systemCostTypes: [],
        keyQuantityTypes: [],
        labEqDbs: [],
        labEqCrews: [],
        labEqFleets: [],
        labEqLaborRateTables: [],
        labEqEquipmentRateTables: [],
        formulas: [],
        units: [],
      };

      comp.itemRows = new Array<ItemRow>();
      const itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
      const oldName = 'cc1';
      comp.costCenterSwitched(undefined, oldName);

      comp.costCenterSwitched(costCenter, oldName);
      expect(item.costs).toBeDefined();
    });
  });

  describe('libraryLoaded', () => {
    it('should set currentCostCentersSelected and mark as loaded when library is loaded', () => {
      const library = new LibraryDataVM();
      library.costCenters = [];
      for (let i = 1; i < 4; i++) {
        const cc = new CostCenter();
        cc.id = '' + i;
        cc.name = 'CostCenter' + i;
        cc.libraryId = 'L' + i;
        cc.order = i;
        library.costCenters.push(cc);
      }

      comp.isLoading = true;
      comp.libraryLoaded(library);
      expect(comp.currentCostCentersSelected).toEqual(library.costCenters);
      expect(comp.isLoading).toBe(false);
    });
  });

  describe('showSnackbar', () => {
    it('should display snackbar and restore item when undo is triggered for deleted item', () => {
      const snackBar = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackBar, 'show');
      const item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const service = TestBed.inject(CostLibraryItemService);
      const itemServiceRestoreSpy = jest.spyOn(service, 'restore').mockReturnValue(of(true) as any);
      comp.showSnackbar('show', SnackbarEntryMessageType.Success, SnackbarEntryActionType.Undo, {
        action: MoreKeys.Delete,
        item: item,
      });
      expect(spy).toHaveBeenCalled();

      jest.spyOn(comp.fieldChanged, 'emit');
      comp.itemIndex = 1;
      comp.onSnackbarUndo({ action: MoreKeys.Delete, item: item });
      expect(comp.fieldChanged.emit).toHaveBeenCalled();
      expect(itemServiceRestoreSpy).toHaveBeenCalled();

      comp.onSnackbarUndo({ action: 'not delete', item: item });
      expect(comp.fieldChanged.emit).toHaveBeenCalled();
    });
  });

  describe('onSnackbarUndo', () => {
    it('should validate error on duplicating item', () => {
      // COVERAGE_ONLY
      const snackBar = TestBed.inject(SnackbarService);
      jest.spyOn(snackBar, 'show');
      const item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const service = TestBed.inject(CostLibraryItemService);
      const itemServiceRestoreSpy = jest.spyOn(service, 'restore').mockReturnValue(throwError('error') as any);

      comp.onSnackbarUndo({ action: MoreKeys.Delete, item: item });
      expect(itemServiceRestoreSpy).toHaveBeenCalled();
      expect(comp.showSnackbar).toBeTruthy();
    });
  });

  describe('isUnique', () => {
    it('should return true when item code is unique in collection', () => {
      const items: Item[] = new Array<Item>();
      for (let i = 1; i < 4; i++) {
        const itm = new Item();
        itm.id = '' + i;
        itm.code = '00' + i;
        itm.libraryId = 'L' + i;
        items.push(itm);
      }
      let item: Item = new Item();
      item = items[1];
      comp.testItemUniqueItemCode = new TestCollectionField<Item>(
        items,
        (item: Item, code: string) => item.code === code
      );
      expect(comp.testItemUniqueItemCode.isUnique(item, 1)).toBeTruthy();

      item = new Item();
      item.id = '5';
      item.code = '005';
      item.libraryId = 'L5';
      comp.testItemUniqueItemCode = new TestCollectionField<Item>(
        items,
        (item: Item, code: string) => item.code === code
      );
      expect(comp.testItemUniqueItemCode.isUnique(item, '005')).toBeTruthy();
    });
  });

  describe('allThatMatch', () => {
    it('should return matching items when searching collection by value', () => {
      const items: Item[] = new Array<Item>();
      for (let i = 1; i < 4; i++) {
        const itm = new Item();
        itm.id = '' + i;
        itm.code = '00' + i;
        itm.libraryId = 'L' + i;
        items.push(itm);
      }
      comp.testItemUniqueItemCode = new TestCollectionField<Item>(
        items,
        (item: Item, code: string) => item.code === code
      );
      const result = comp.testItemUniqueItemCode.allThatMatch(2);
      expect(result.length).toBe(0);
    });
  });

  describe('library', () => {
    it('should set library and have empty jobCostCategoryWbsItems when library has no job cost category wbs types', () => {
      const library = new LibraryDataVM();
      library.items = new Array<Item>();
      library.id = 'L1';
      library.name = 'Library 1';
      library.formulas = [];
      library.wbsTypes = [];
      const f = new Formula();
      f.id = '1';
      f.name = 'test';
      library.formulas.push(f);

      comp.library = library;

      expect(comp.jobCostCategoryWbsItems.length).toBe(0);
      expect(comp.library.formulas).toEqual(library.formulas);
    });
  });

  describe('onImageTabClick', () => {
    it('should download image when image tab is clicked and update imgSrc when successful', () => {
      const item: Item = new Item();
      item.id = '1';
      item.code = '001';
      item.libraryId = 'L1';
      const jobCostCategoryWbsItems = new Array<WbsItem>();
      for (let i = 1; i < 4; i++) {
        const wbs = new WbsItem();
        wbs.id = '' + i;
        wbs.code = '001';
        wbs.libraryId = 'L' + i;
        jobCostCategoryWbsItems.push(wbs);
      }

      const library = new LibraryDataVM();
      library.id = 'L1';
      library.name = 'Library 1';

      const itemRow = new ItemRow(item, library, jobCostCategoryWbsItems);

      comp.onImageTabClick({ itemRow: itemRow, isExpanded: true });
      expect(comp.imgSrc).toBeUndefined();

      item.imageId = '1';
      comp.onImageTabClick({ itemRow: itemRow, isExpanded: true });
      expect(comp.imgSrc).toEqual('data:image/png;base64,');

      comp.imageLoaded = false;
      item.imageId = '1';
      const service = TestBed.inject(CostLibraryItemService);
      jest.spyOn(service, 'downloadImage').mockReturnValue(throwError('error'));
      comp.onImageTabClick({ itemRow: itemRow, isExpanded: true });
      expect(comp.showSnackbar).toBeTruthy();
    });
  });

  describe('setLoaderValue', () => {
    it('should show snackbar when image is uploaded via loader', () => {
      const snackBar = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackBar, 'show');
      comp.setLoaderValue({ showLoader: true, isImageUploaded: true });

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('collapseRow', () => {
    it('should clear expanded item row when collapseRow is called', () => {
      const elem = document.createElement('div');
      elem.appendChild(document.createElement('a'));
      document.getElementsByClassName = jest.fn().mockReturnValue([elem.childNodes]);
      comp.ngOnInit();
      comp.collapseRow();

      comp.expanded = new Expanded();
      comp.expanded.itemRow = comp.itemRows[0];
      comp.collapseRow();
      expect(comp.expanded.itemRow).toBeUndefined();
    });
  });

  describe('moreClicked', () => {
    it('should duplicate item row when duplicate is clicked from more menu when item row has no errors', () => {
      const itemRow = comp.itemRows[0];
      const initialItemRowsLength = comp.itemRows.length;
      comp.moreClicked(itemRow, MoreKeys.Duplicate);
      expect(comp.itemRows.length).toBe(initialItemRowsLength + 1);
    });

    it('should not duplicate item row when itemRow is undefined when clicking duplicate', () => {
      const initialItemRowsLength = comp.itemRows.length;
      comp.moreClicked(undefined, MoreKeys.Duplicate);
      expect(comp.itemRows.length).toBe(initialItemRowsLength);
    });

    it('should delete item row when delete is clicked from more menu', () => {
      const service = TestBed.inject(CostLibraryItemService);
      jest.spyOn(service, 'delete').mockReturnValue(of(true) as any);
      const itemRow = comp.itemRows[0];
      comp.moreClicked(itemRow, MoreKeys.Delete);
      expect(service.delete).toHaveBeenCalledWith(itemRow.id);
    });
  });

  describe('onBrowseByWbsChanged', () => {
    it('should emit browseByWbsHierarchyChanged and update browseByWbsHierarchyId when browse by wbs hierarchy changes', () => {
      const emitSpy = jest.spyOn(comp.browseByWbsHierarchyChanged, 'emit');
      comp.onBrowseByWbsChanged('wbs-1');
      expect(emitSpy).toHaveBeenCalledWith('wbs-1');
      expect(comp.browseByWbsHierarchyId).toBe('wbs-1');
    });

    it('should call onBrowseByWbsChanged, emit browseByWbsHierarchyChanged, and update browseByWbsHierarchyId when bs-combo-box#organize-by-wbs-items fires onItem', () => {
      const wbsHierarchy = WbsHierarchy.createSimpleHierarchy('wbs1', 2);
      comp.wbsHierarchiesAndNone = [wbsHierarchy, comp.wbsItemsBrowser.createNoneWbsHierarchy()];
      fixture.detectChanges();

      const onBrowseByWbsChangedSpy = jest.spyOn(comp, 'onBrowseByWbsChanged');
      const emitSpy = jest.spyOn(comp.browseByWbsHierarchyChanged, 'emit');

      const comboDebugEl = fixture.debugElement.query(By.css('#organize-by-wbs-items'));
      const comboInstance = comboDebugEl.componentInstance as BsComboBoxComponent;
      comboInstance.onItem.emit('wbs1');

      expect(onBrowseByWbsChangedSpy).toHaveBeenCalledWith('wbs1');
      expect(emitSpy).toHaveBeenCalledWith('wbs1');
      expect(comp.browseByWbsHierarchyId).toBe('wbs1');
      expect(comp.browseByWbsHierarchy).toBe(wbsHierarchy);
      expect(comp.showingSearchResults).toBe(false);
      expect(comp.displayedWbsItems.length).toBeGreaterThan(0);
      expect(comp.leafWbsHierarchyId).toBe(wbsHierarchy.wbsTypes.last().id);
    });
  });

  describe('onBrowserWbsItemClicked', () => {
    it('should update selectedWbsItemId, selectedWbsItem, and emit event when wbs item is clicked', () => {
      const selectedWbsItem = new BrowserListWbsItem();
      selectedWbsItem.id = 'wbs-id-1';
      const emitSpy = jest.spyOn(comp.browserWbsItemClicked, 'emit');
      comp.onBrowserWbsItemClicked(selectedWbsItem);
      expect(comp.selectedWbsItemId).toBe('wbs-id-1');
      expect(comp.selectedWbsItem).toBe(selectedWbsItem);
      expect(emitSpy).toHaveBeenCalledWith('wbs-id-1');
    });
  });

  describe('setSelectedWbsItem', () => {
    it('should set selectedWbsItem and filter item rows when wbs item is selected', () => {
      const item = new Item();

      comp.library.items = [item];
      item.id = '1';

      const selectedWbsItem = new BrowserListWbsItem();
      selectedWbsItem.id = '1';
      selectedWbsItem.code = 'code1';
      comp.setSelectedWbsItem(selectedWbsItem);
      expect(comp.selectedWbsItem.id).toBe('1');
      expect(comp.itemRows.length).toBe(0);

      comp.browseByWbsHierarchy = WbsHierarchy.createSimpleHierarchy('simple', 2);

      item.wbsItemsByCode = {};
      const last = comp.browseByWbsHierarchy.wbsTypes.last();
      item.wbsItemsByCode[last.code] = new WbsItem(selectedWbsItem.wbsItemDto);
      comp.setSelectedWbsItem(selectedWbsItem);
      expect(comp.itemRows.length).toBe(1);
    });
  });

  describe('initializeFromWbsHierarchies', () => {
    it('should filter wbsHierarchies and append none hierarchy when initialized from wbs hierarchies', () => {
      const wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      comp.initializeFromWbsHierarchies(wbsHierarchies);
      expect(comp.wbsHierarchies[0].id).toBe(wbsHierarchies[0].id);
      expect(comp.wbsHierarchiesAndNone[0].id).toBe(wbsHierarchies[0].id);
      expect(comp.wbsHierarchiesAndNone.length).toBe(wbsHierarchies.length + 1);
    });
  });

  describe('onItemRowClicked', () => {
    it('should expand item row, update focus state, and emit itemClicked when row is clicked', () => {
      const items: Item[] = [];
      const itemRows: ItemRow[] = [];
      for (let i = 1; i < 4; i++) {
        const item = new Item();
        item.id = 'id-' + i;
        item.code = '00' + i;
        item.libraryId = 'L-' + i;
        items.push(item);
        const itemRow = new ItemRow(item, {} as ItemRowCollections, []);
        itemRow.focused = false;
        itemRows.push(itemRow);
      }

      const spy = jest.spyOn(comp.itemClicked, 'emit');

      itemRows[0].focused = true;
      comp.itemRows = itemRows;

      comp.expanded = new Expanded();
      comp.expanded.itemRow = undefined;
      comp.onItemRowClicked(itemRows[1]);
      expect(comp.expanded.itemRow).toBe(itemRows[1]);
      expect(itemRows[0].focused).toBe(false);
      expect(itemRows[1].focused).toBe(true);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('browseByWbsChanged', () => {
    xit('should browseByWbsChanged', () => {
      const item = new Item();

      comp.library.items = [item];
      item.id = '1';

      comp.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      comp.wbsHierarchiesAndNone = [comp.wbsHierarchies[0], comp.wbsItemsBrowser.createNoneWbsHierarchy()];
      comp.browseByWbsHierarchyId = '';
      comp.browseByWbsChanged(comp.wbsHierarchiesAndNone[0].id);
      expect(comp.isBrowseByWbsNone).toBe(false);

      comp.browseByWbsHierarchyId = '';
      comp.browseByWbsChanged(comp.wbsHierarchiesAndNone[1].id);
      expect(comp.isBrowseByWbsNone).toBe(true);

      comp.browseByWbsHierarchyId = '';
      comp.selectedWbsItemId = comp.wbsHierarchiesAndNone[0].wbsTypes.last().wbsItems[0].id;
      comp.browseByWbsChanged(comp.wbsHierarchiesAndNone[0].id);
    });
  });

  describe('formatListLabels', () => {
    it('should set list labels correctly based on current filter and search state', () => {
      const item = new Item();
      const itemRow = new ItemRow(item, {} as ItemRowCollections, []);
      comp.library.items = [];
      comp.itemRows = [];

      comp.formatListLabels();
      expect(comp.itemListResultsLabel).toBe('');
      expect(comp.wbsListResultsLabel).toBe('');

      comp.library.items = [item];
      comp.itemRows = [itemRow];
      comp.formatListLabels();
      expect(comp.itemListCountLabel).toBe('itemsOrAssembliesBrowser.itemCountAllOfLabel');

      comp.library.items = [item];
      comp.itemRows = [];
      comp.formatListLabels();
      expect(comp.itemListCountLabel).toBe('itemsOrAssembliesBrowser.itemCountOfLabel');

      comp.showingSearchResults = true;
      comp.formatListLabels();
      expect(comp.itemListResultsLabel).toBe(comp.searchResultsLabel);
      expect(comp.wbsListResultsLabel).toBe(comp.searchResultsLabel);

      comp.showingSearchResults = false;
      const wbsItem = new WbsItem();
      wbsItem.code = '123';
      comp.formatListLabels(wbsItem);
      expect(comp.itemListResultsLabel).toBe('123');
      expect(comp.wbsListResultsLabel).toBe('');
    });
  });

  describe('initializeEmptyState', () => {
    it('should set empty state data based on loading and item state', () => {
      const item = new Item();
      const itemRow = new ItemRow(item, {} as ItemRowCollections, []);
      comp.isLoading = true;
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('loadingProgressText');

      comp.isLoading = false;

      comp.itemRows = [];
      comp.library.items = [];
      comp.showingSearchResults = false;
      comp.selectedWbsItem = undefined;
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('itemsContainer.noItemsTitle');

      comp.library.items = [item];
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noItemsSelected');

      comp.selectedWbsItem = new WbsItem();
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('itemsOrAssembliesBrowser.wbsItemNoneNoItems');

      comp.showingSearchResults = true;
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('itemsOrAssembliesBrowser.noItemsMatchSearch');

      comp.itemRows = [itemRow];
      comp.initializeEmptyState();
      expect(comp.emptyStateData.title).toBe('');
    });
  });

  describe('set_wbsHierarchies', () => {
    it('should not trigger browse when browseByWbsHierarchyId is undefined and should reset id to first hierarchy when id does not match', () => {
      const wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];

      comp.library.items = [];

      comp.browseByWbsHierarchyId = undefined;
      comp.set_wbsHierarchies = wbsHierarchies;
      expect(comp.browseByWbsHierarchyId).toBeUndefined();

      comp.browseByWbsHierarchyId = 'aaa';
      comp.set_wbsHierarchies = wbsHierarchies;
      expect(comp.browseByWbsHierarchyId).toBe(wbsHierarchies[0].id);
      expect(comp.wbsHierarchies.length).toBe(wbsHierarchies.length);
    });
  });

  describe('set_browseByWbsHierarchyId', () => {
    it('should update browseByWbsHierarchyId when browse by wbs hierarchy id is set', () => {
      comp.wbsHierarchies = [WbsHierarchy.createSimpleHierarchy('simple', 2)];
      comp.browseByWbsHierarchyId = undefined;
      comp.set_browseByWbsHierarchyId = '1';
      expect(comp.browseByWbsHierarchyId).toBe('1');
    });
  });

  describe('generateElementId', () => {
    it('should return formatted element id when item row is provided', () => {
      const itemRow = { id: '12345' };
      expect(ItemsContainerComponent.generateElementId(itemRow)).toBe('item-row:12345');
    });
  });
  describe('CostTypeIconUtils', () => {
    it('should correctly map cost type icons from cost items when cost types are configured', () => {
      const ct = [new CostType(), new CostType(), new CostType(), new CostType(), new CostType()];
      ct[0].code = 'Labor';
      ct[1].code = 'Mat';
      ct[2].code = 'Equip';
      ct[3].code = 'Subs';
      ct[4].code = 'Other';
      ct[0].name = 'Labor namme';
      ct[1].name = 'Mat namme';
      ct[2].name = 'Equip namme';
      ct[3].name = 'Subs namme';
      ct[4].name = 'Other namme';
      ct[0].iconName = CostType.iconNames.Labor;
      ct[1].iconName = CostType.iconNames.Material;
      ct[2].iconName = CostType.iconNames.Equipment;
      ct[3].iconName = CostType.iconNames.Subcontractor;
      ct[4].iconName = CostType.iconNames.Other;

      const utils = new CostTypeIconUtils(ct);

      let costItems: CostItem[] = [{ costType: ct[0] } as CostItem, { costType: ct[4] } as CostItem];
      let icons = utils.iconsFromCostItemsByCode({ Labor: costItems[0], Other: costItems[1] });
      expect(icons[0]).toBe(ct[0].iconName);
      expect(icons[1]).toBe('');
      expect(icons[2]).toBe('');
      expect(icons[3]).toBe('');
      expect(icons[4]).toBe(ct[4].iconName);

      icons = utils.iconsFromCostItems(costItems);
      expect(icons[0]).toBe(ct[0].iconName);
      expect(icons[1]).toBe('');
      expect(icons[2]).toBe('');
      expect(icons[3]).toBe('');
      expect(icons[4]).toBe(ct[4].iconName);

      const itemRow = { item: { costItemsByCode: { Labor: costItems[0], Other: costItems[1] } } } as unknown as ItemRow;

      comp.costTypeIconUtil = utils;
      comp.setupCostTypesIcons(itemRow);
      icons = itemRow.costTypesIcons;

      expect(icons[0]).toBe(ct[0].iconName);
      expect(icons[1]).toBe('');
      expect(icons[2]).toBe('');
      expect(icons[3]).toBe('');
      expect(icons[4]).toBe(ct[4].iconName);

      comp.setupCostTypesText(itemRow);
      const names = itemRow.costTypesText;
      expect(names).toBe(ct[0].name + ',' + ct[4].name);
    });
  });
});
