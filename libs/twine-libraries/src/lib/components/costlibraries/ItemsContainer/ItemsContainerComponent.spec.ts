import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { MatIconModule } from "@angular/material/icon";
import { ScrollDispatchModule } from '@angular/cdk/scrolling';

import { TwineCommonModule } from "../../../common/twine-common.module"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { ItemsContainerComponent } from "./ItemsContainerComponent"
import { ItemRowContainerComponent } from "../ItemRowContainer/ItemRowContainerComponent"
import { ItemFormItemRowComponent } from "../item-form-item-row/item-form-item-row.component"
import { ItemFormCostRowComponent } from "../item-form-cost-row/item-form-cost-row.component"
import { ItemFormGrandRowComponent } from "../item-form-grand-row/item-form-grand-row.component"
import { WbsRowComponent } from "../wbs-row/wbs-row"
import { Component } from "@angular/core";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow, ItemRowCollections } from "../ItemRowContainer/item-row";
import { CostCenterVM as CostCenter, CostCenterVM } from "apps/twineui/src/app/viewModel/costcenter";
import { WbsTypeVM as WbsType, WbsTypeVM } from "apps/twineui/src/app/viewModel/wbstype";
import { compose } from "@ngrx/store";
import { of } from "rxjs";
import { CostCenterService } from "libs/twine-persist/src/lib/costcenters/services/costcenter.service";


describe(ItemsContainerComponent.name, () => {
  let comp: ItemsContainerComponent;
  let fixture: ComponentFixture<ItemsContainerComponent>;

  beforeEach(async(() => {

    const costLibraryServiceStub = <any>{
      update(id, patch){ 
        return of([]);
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
        TwineCommonModule
      ],
      providers: [
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: "http://localhost:49792/costlibraries" } },
        { provide: CostCenterService, useFactory: () => costLibraryServiceStub }
      ]
    });
  }));

  beforeEach(() => {

    fixture = TestBed.createComponent(ItemsContainerComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  xit('Build Items Rows', () => {
    const item: Item[] = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      item.push(itm);
    }
    comp.library=new LibraryDataVM();
    comp.library.items=new Array<Item>();
    comp.library.items = item;
    comp.library = new LibraryDataVM();
    comp.library.id = "L1";
    comp.library.name = "Library 1";

    comp.jobCostCategoryWbsItems = new Array();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      comp.jobCostCategoryWbsItems.push(wbs);
    }
    comp.itemRows=new Array<ItemRow>();
    comp.buildItemRows(item);
    expect(comp.itemRows.length).toBe(3);
  });

  xit('Should Add Row', () => {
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
      let cc=new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    comp.currentCostCentersSelected=costCenters;
    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs= new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };

    let collection={wbsTypes,costCenters,"systemCostTypes":[],"formulas":[],"units":[]};

    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,collection,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }

    item.id = '5';
    item.code = "005";
    item.libraryId = "L5";

    let result = comp.addItemRow(item);
    expect(result).toBeTruthy();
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

    let library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    let itemRows = new ItemRow(item, library, jobCostCategoryWbsItems);

    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,null,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let deleteItem = { 'itemRow': itemRows, 'item': item };
    comp.onItemDeleted(deleteItem);
    expect(comp.itemRows.length).toBe(3);
  });

  xit('On Item Expanded', () => {
    let item: Item = new Item();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";

    comp.library = new LibraryDataVM();
    comp.library.items = new Array<Item>();
    for (let i = 1; i < 4; i++) {
      let itm = new Item();
      itm.id = '' + i;
      itm.code = "00" + 'i';
      itm.libraryId = "L" + "i";
      comp.library.items.push(itm);
    }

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

    let itemRows = new ItemRow(item, library, jobCostCategoryWbsItems);
    let expandItem = { 'itemRow': itemRows, 'isExpanded': true };

    comp.itemRows=new Array<ItemRow>();
    comp.onItemExpandedOrCollapsed(expandItem);
    expect(comp.itemRows.length).toBe(3);

  });

  xit('On Duplicating Item', () => {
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

    item.wbses={};
    let library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    let itemRows = new ItemRow(item, library, jobCostCategoryWbsItems);
    comp.itemRows = new Array<ItemRow>();
        
    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc=new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs= new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };

    let collection={wbsTypes,costCenters,"systemCostTypes":[],"formulas":[],"units":[]};

    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,collection,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let duplicateItem = { 'itemRow': itemRows, 'item': item };

    comp.onItemDuplicated(duplicateItem);
    expect(comp.itemRows.length).toBe(4);
  });

  xit('on Item Field Changed', () => {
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
      let itemr=new ItemRow(item,null,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let values: Object = new Object({ "id": '2' });
    let fieldItem = { 'itemRow': itemRows, 'item': item, values };
    comp.onItemFieldChanged(fieldItem);
  });

  it('Should filter Cost Centers and WBS Type', () => {
    const costCenters: CostCenter[] = new Array<CostCenterVM>();
    for (let i = 1; i < 4; i++) {
      let cc=new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs= new WbsType();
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

    let costCenters: CostCenter = new CostCenter();
    costCenters.id = "2";
    costCenters.name = "CostCenter2";
    costCenters.libraryId = "Lib1";
    costCenters.order = 2;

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

    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,null,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }

    comp.currentCostCentersSelected = [];
    comp.costCenterAdded(costCenters);
    expect(comp.currentCostCentersSelected.length).toBe(1);
  });

  xit('on Renaming Cost Center', () => {
    let costCenter: CostCenter = new CostCenter();
    costCenter.id = "2";
    costCenter.name = "CostCenter2";
    costCenter.libraryId = "Lib1";
    costCenter.order = 2;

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

    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,null,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let oldName = "CostCenter";
    comp.costCenterRenamed(costCenter, oldName);
    /////
  });

  it('On Deleting Cost Center', () => {

    comp.currentCostCentersSelected = [];
    let costCenters: CostCenter[] = [];
    for (let i = 1; i < 4; i++) {
      let cc=new CostCenter();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };
    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs= new WbsType();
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

    const jobCostCategoryWbsItems = new Array<WbsItem>();
    for (let i = 1; i < 4; i++) {
      let wbs = new WbsItem();
      wbs.id = '' + i;
      wbs.code = "001";
      wbs.libraryId = "L" + "i";
      jobCostCategoryWbsItems.push(wbs);
    }

    let collection={wbsTypes,costCenters,"systemCostTypes":[],"formulas":[],"units":[]};
    comp.itemRows = new Array();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,collection,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    comp.currentCostCentersSelected = costCenters;

    let name = "CostCenter2";
    comp.costCenterDeleted(name);
    expect(comp.currentCostCentersSelected.length).toBe(3);
  });

  it('On Switching Cost Center', () => {
    let costCenter = new CostCenter();
    costCenter.id = "2";
    costCenter.name = "CostCenter2";
    costCenter.libraryId = "Lib1";
    costCenter.order = 2;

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
      let cc=new CostCenterVM();
      cc.id = '' + i;
      cc.name = "CostCenter" + 'i';
      cc.libraryId = "L" + "i";
      cc.order = i;
      costCenters.push(cc);
    };

    const wbsTypes: WbsType[] = [];
    for (let i = 1; i < 4; i++) {
      let wbs= new WbsType();
      wbs.id = '' + i;
      wbs.name = "wbsType" + 'i';
      wbs.parentId = "P" + "i";
      wbs.order = i;
      wbsTypes.push(wbs);
    };
    let collection={wbsTypes,costCenters,"systemCostTypes":[],"formulas":[],"units":[]};
    comp.itemRows = new Array<ItemRow>();
    for (let i = 1; i < 4; i++) {
      let itemr=new ItemRow(item,collection,jobCostCategoryWbsItems);
      comp.itemRows.push(itemr);
    }
    let oldName = "CostCenter";

    comp.costCenterSwitched(costCenter, oldName);
    ////
  })
  // TODO: More
});
