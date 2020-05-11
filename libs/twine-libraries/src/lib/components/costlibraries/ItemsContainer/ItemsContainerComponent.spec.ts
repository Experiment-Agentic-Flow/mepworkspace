import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { MatIconModule } from "@angular/material/icon";
import { ScrollDispatchModule } from '@angular/cdk/scrolling';

import { TwineCommonModule } from "../../../common/twine-common.module"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { ItemsContainerComponent, Expanded, TestCollectionField } from "./ItemsContainerComponent"
import { ItemRowContainerComponent } from "../ItemRowContainer/ItemRowContainerComponent"
import { ItemFormItemRowComponent } from "../item-form-item-row/item-form-item-row.component"
import { ItemFormCostRowComponent } from "../item-form-cost-row/item-form-cost-row.component"
import { ItemFormGrandRowComponent } from "../item-form-grand-row/item-form-grand-row.component"
import { WbsRowComponent } from "../wbs-row/wbs-row"
import { Component } from "@angular/core";
import { Item, Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { LibraryData as LibraryDataVM } from "libs/twine-libraries/src/lib/models/viewmodel/librarydata";
import { Wbs as WbsItem } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { ItemRow, ItemRowCollections } from "../ItemRowContainer/item-row";
import { CostCenter, CostCenter as CostCenterVM } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { WbsType, WbsType as WbsTypeVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { of } from "rxjs";
import { CostCenterService } from "libs/twine-persist/src/lib/costcenters/services/costcenter.service";
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryItemService } from "libs/twine-persist/src/lib/costlibraries/services/costlibraryitem.service";
import { Cost as CostVM } from "libs/twine-libraries/src/lib/models/viewmodel/cost";
import { SnackbarEntryActionType } from "../../../common/snackbar/SnackbarEntry";
import { CostType as CostTypeVM } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";
import { SnackbarService } from "../../../common/snackbar/SnackbarService";
import { TestHelper } from "libs/twine-libraries/src/test/TestHelper";
import { MoreKeys } from "../../../common/MoreMenuComponent";

describe(ItemsContainerComponent.name, () => {
  let comp: ItemsContainerComponent;
  let fixture: ComponentFixture<ItemsContainerComponent>;

  beforeEach(async(() => {

    const costLibraryServiceStub = <any>{
      delete: () => { },
      update(id, patch) {
        return of([]);
      },
      restore(id) {
        return of(`${id}/restore`);
      },
    };

    TestBed.configureTestingModule({
      declarations: [
        ItemsContainerComponent,
        ItemRowContainerComponent,
        ItemFormItemRowComponent,
        ItemFormGrandRowComponent,
        ItemFormCostRowComponent,
        WbsRowComponent
      ],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule,
        ScrollDispatchModule,
        TwineCommonModule,
        RouterTestingModule
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } },
        { provide: CostLibraryItemService, useFactory: () => costLibraryServiceStub }
      ]
    });
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(ItemsContainerComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();

    const item: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      item.push(itm);
    }
    let library = new LibraryDataVM();
    library.items = new Array<Item>();
    library.items = [...item];
    library.id = "L1";
    library.name = "Library 1";
    library.formulas = [];
    library.wbsTypes = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbs.isJobCostCategory = true;
      library.wbsTypes.push(wbs);
    };
    comp.library = library;

    // let collection = new LibraryDataVM();
    // library.id = "L1";
    // library.name = "Library 1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    let item1: Item = new Item();
    item1.id = '1';
    item1.code = "001";
    item1.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '1';
    item1.costs = { ['c1']: cost };

    //let itemr = new ItemRow(item1, collection, jobCostCategoryWbsItems);

    // comp.itemRows = new Array();
    // for (let i = 1; i < 4; i++) {
    //   comp.itemRows.push(itemr);
    // }

  });

  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  it('Build Items Rows', () => {
    const item: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      item.push(itm);
    }

    comp.jobCostCategoryWbsItems = new Array();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      comp.jobCostCategoryWbsItems.push(wbs);
    }

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    comp.itemRows = new Array<ItemRow>();
    comp.itemsFiltered(item);
    expect(comp.itemRows.length).toBe(3);
  });

  it('Should Add Row', () => {
    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    comp.currentCostCentersSelected = [...costCenters];
    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };

    let collection = { wbsTypes, costCenters, "systemCostTypes": null, "formulas": null, "units": null };
    let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);

    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      if (i === 2) {
        itemr.item = new Item();
        itemr.item.id = '1';
        itemr.item.libraryId = "L1";
        comp.itemRows.push(itemr);
      }
      else {
        itemr.errorIds = ['1'];
        comp.itemRows.push(itemr);
      }
    }

    item.id = '5';
    item.code = "005";
    item.libraryId = "L5";
    comp.expanded.itemRow = itemr;
    let result = comp.addItemRow(item);
    itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      itemr.errorIds = ['1'];
      comp.itemRows.push(itemr);
    }
    result = comp.addItemRow(item);

    fixture.detectChanges();

    expect(result).toBeFalsy();
  });

  it('Should Delete Item', () => {
    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }
    let itemRows = new ItemRow(item, null, jobCostCategoryWbsItems);
    comp.itemRows.push(itemRows);

    let deleteItem = { 'itemRow': itemRows, 'item': item };
    let service = TestBed.get(CostLibraryItemService);
    spyOn(service, 'delete').and.returnValue(of(true));
    comp.onItemDeleted(deleteItem);
    expect(comp.itemRows.length).toBe(3);

    item.code = undefined;
    comp.expanded = new Expanded();
    comp.expanded.itemRow = new ItemRow(item, null, jobCostCategoryWbsItems);
    comp.onItemDeleted({ 'itemRow': itemRows, 'item': new CostVM });
    comp.onItemAdded(deleteItem);
    comp.onItemAdded({ 'itemRow': itemRows, 'item': new CostVM });
    comp.deleteItemRow('delete');

    item.code=undefined;
    itemRows = new ItemRow(item, null, jobCostCategoryWbsItems);
    comp.onItemDeleted({ 'itemRow': itemRows, 'item': new CostVM });
    comp.deleteItemRow('delete');
    expect(comp.itemRows.length).toBe(3);

  });

  it('On Item Expanded', () => {
    let item1: Item = new Item();
    item1.id = '1';
    item1.code = "001";
    item1.libraryId = "L1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    let library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    let itemRows = new ItemRow(item1, library, jobCostCategoryWbsItems);
    let expandItem = { 'itemRow': itemRows, 'isExpanded': true };

    comp.itemRows = new Array<ItemRow>();
    comp.onItemExpandedOrCollapsed(expandItem);
    expect(comp.itemRows.length).toBe(3);

    expandItem = { 'itemRow': itemRows, 'isExpanded': false };
    comp.onItemExpandedOrCollapsed(expandItem);

  });

  it('On Duplicating Item', () => {
    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '001';
    item.costs = { ['c1']: cost };

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    item.wbses = { ['1']: jobCostCategoryWbsItems[0] };
    let library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    let itemRows = new ItemRow(item, library, jobCostCategoryWbsItems);
    comp.itemRows = new Array<ItemRow>();

    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };

    let collection = { wbsTypes, costCenters, "systemCostTypes": [], "formulas": [], "units": [] };

    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let duplicateItem = { 'itemRow': itemRows, 'item': item };

    comp.onItemDuplicated(duplicateItem);
    expect(comp.itemRows.length).toBe(4);

    let duplicate = { 'itemRow': itemRows, 'item': new CostVM() };
    comp.onItemDuplicated(duplicate);
  });

  it('on Item Field Changed', () => {
    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    let library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    const itemRows = new ItemRow(item, library, jobCostCategoryWbsItems);

    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let values: Object = new Object({ "id": '2' });
    let fieldItem = { 'itemRow': itemRows, 'item': item, values };
    comp.onItemFieldChanged(fieldItem);

  });

  it('Should filter Cost Centers and WBS Type', () => {
    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };
    comp.currentCostCentersSelected = [];
    comp.filterCostCenters(costCenters);
    comp.filterWbsTypes(wbsTypes);
    expect(comp.currentCostCentersSelected == costCenters).toBeTruthy();
  });

  it('on Adding Cost Center', () => {

    let costCenter: CostCenter = new CostCenter();
    costCenter.id = "2";
    costCenter.name = "CostCenter2";
    costCenter.libraryId = "Lib1";
    costCenter.order = 2;

    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '001';
    item.costs = { ['c1']: cost };

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }
    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };
    let costCenters=[costCenter];
    let collection:ItemRowCollections = { wbsTypes, costCenters, "systemCostTypes": null, "formulas": null, "units": null };

    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }

    comp.currentCostCentersSelected = [];
    comp.costCenterAdded(costCenter);
    expect(comp.currentCostCentersSelected.length).toBe(1);
  });

  xit('on Renaming Cost Center', () => {

    let costCenter = new CostCenter();
    costCenter.id = "2";
    costCenter.name = "cc2";
    costCenter.libraryId = "Lib1";
    costCenter.order = 2;

    let item: Item = new Item();
    item.id = '1';
    item.code = "1";
    item.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '1';
    cost.costCenter =new CostCenter();
    cost.costCenter = {...costCenter};
    item.costs = { ['1@cc']: cost,['1@cc2']: cost};

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }
    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };
    let collection = { wbsTypes, costCenters, "systemCostTypes": [], "formulas": [], "units": [] };
    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let oldName = "cc";
    let service = TestBed.get(CostLibraryItemService);
    spyOn(service, 'update').and.returnValue(of(true));
    
    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, null, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }

    comp.costCenterRenamed(costCenter, oldName);

  });

  it('On Deleting Cost Center', () => {

    comp.currentCostCentersSelected = [];
    let costCenters: CostCenter[] = [];
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenter();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };
    let wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };

    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '001';
    item.costs = { ['1']: cost ,'2':cost};

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    let collection = { wbsTypes, costCenters, "systemCostTypes": [], "formulas": [], "units": [] };
    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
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

  xit('On Switching Cost Center', () => {
    let costCenter = new CostCenter();
    costCenter.id = "2";
    costCenter.name = "cc2";
    costCenter.libraryId = "Lib1";
    costCenter.order = 2;

    let item: Item = new Item();
    item.id = '1';
    item.code = "1";
    item.libraryId = "L1";
    let cost = new CostVM();
    cost.costType = new CostTypeVM;
    cost.costType.id = '1';
    cost.costType.code = '1';
    cost.costCenter =new CostCenter();
    cost.costCenter = {...costCenter};
    item.costs = { ['1@cc']: cost,['1@cc2']: cost};

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }
    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };
    let collection = { wbsTypes, costCenters, "systemCostTypes": [], "formulas": [], "units": [] };
    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr = new ItemRow(item, collection, jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let oldName = "cc";

    comp.costCenterSwitched(costCenter, oldName);
  })

  it('Should be able to get Heigth of the item', () => {
    let height = comp.itemsHeight;
    let formHeight = comp.itemFormHeight;

    expect(height == null).toBeFalsy();
    expect(formHeight == null).toBeFalsy();

  })

  it('should load library', () => {
    let library = new LibraryDataVM();
    library.costCenters = [];
    for (let i = 1; i < 4; i++) {
      let cc = new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      library.costCenters.push(cc);
    };

    comp.libraryLoaded(library);
  })

  it('Should show snack bar', () => {
    let snackBar = TestBed.get(SnackbarService);
    let spy = spyOn(snackBar, 'show');
    let item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";
    let service = TestBed.get(CostLibraryItemService);
    spyOn(service, 'restore').and.returnValue(of(true));
    comp.showSnackbar('show', SnackbarEntryActionType.Undo, { action: MoreKeys.Delete, item: item });
    expect(spy).toHaveBeenCalled();

    comp.showSnackbarError('Error', [], SnackbarEntryActionType.Retry);
    expect(spy).toHaveBeenCalled();

  });

  it('Should check Test Collection Field  is unique', () => {
    const items: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      items.push(itm);
    };
    let item: Item = new Item();
    item = items[1];
    comp.testItemUniqueItemCode = new TestCollectionField<Item>(items, (item: Item, code: string) => item.code === code);
    expect(comp.testItemUniqueItemCode.isUnique(item, 1)).toBeTruthy();

    item = new Item();
    item.id = '5';
    item.code = "005";
    item.libraryId = "L5";
    comp.testItemUniqueItemCode = new TestCollectionField<Item>(items, (item: Item, code: string) => item.code === code);
    expect(comp.testItemUniqueItemCode.isUnique(item, '005')).toBeTruthy();

  })

  it('Should check all that match', () => {
    const items: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      items.push(itm);
    };
    comp.testItemUniqueItemCode = new TestCollectionField<Item>(items, (item: Item, code: string) => item.code === code);
    let result = comp.testItemUniqueItemCode.allThatMatch(2);
    expect(result.length).toBe(0);
  })
  // TODO: More
});
