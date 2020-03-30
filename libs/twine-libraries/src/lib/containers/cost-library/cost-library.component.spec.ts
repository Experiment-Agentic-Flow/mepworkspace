import { ScrollDispatchModule } from '@angular/cdk/scrolling';
// Use this instead of HttpClientModule, or you may get Uncaught [object Object]
// See https://stackoverflow.com/questions/48101519/karma-start-fails-headlesschrome-error-uncaught-object-object
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
// ActivatedRoute needs it
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { TwineCommonModule } from "../../common/twine-common.module";
import { TestHelper } from "../../../test/TestHelper"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { CostLibraryComponent } from './cost-library.component';
import { ChipPanelComponent } from '../../components/costlibraries/chip-panel/chip-panel.component';
import { ChipComponent } from '../../components/costlibraries/chip/ChipComponent';
import { ItemsContainerComponent } from '../../components/costlibraries/ItemsContainer/ItemsContainerComponent';
import { ItemRowContainerComponent } from '../../components/costlibraries/ItemRowContainer/ItemRowContainerComponent';
import { ItemFormItemRowComponent } from '../../components/costlibraries/item-form-item-row/item-form-item-row.component';
import { ItemFormCostRowComponent } from '../../components/costlibraries/item-form-cost-row/item-form-cost-row.component';
import { ItemFormGrandRowComponent } from '../../components/costlibraries/item-form-grand-row/item-form-grand-row.component';
import { WbsRowComponent } from '../../components/costlibraries/wbs-row/wbs-row';

import { CostCenterVM } from 'apps/twineui/src/app/viewModel/costcenter';
import { CostLibrarySettingsComponent } from '../../components/costlibraries/cost-library-settings/cost-library-settings.component';
import { CostCenterDto } from 'apps/twineui/src/app/dto/costcenter';
import { LibraryDataVM } from 'apps/twineui/src/app/viewModel/librarydata';
import { ItemVM, ItemVM as Item } from 'apps/twineui/src/app/viewModel/item';
import { NoneCondition, StartWithCondition } from "../../common/filters/filter-conditions"
import { CostVM } from 'apps/twineui/src/app/viewModel/cost';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { ChipSelection } from '../../components/costlibraries/chip/ChipComponent';
import { WbsService } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { RowHelper } from '../../utils/row-helper/row-helper';
import { JsonPatch, CrudService } from 'libs/twine-persist/src/lib/CrudService';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';
import { ChipPanelService } from "../../components/costlibraries/chip-panel/chip-panel-service"
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';
import { WbsVM as WbsItem } from "apps/twineui/src/app/viewModel/wbs";
import { ItemRow } from '../../components/costlibraries/ItemRowContainer/item-row';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  const ccpId = "panelCostCenters";



  beforeEach(async(() => {

    const costLibrariesServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      },
      getById(id: string) {
        return of({ items: undefined })
      },
      update(id: string, patch: JsonPatch) { return of([]) },
      add: (value: any) => { },
      delete: (id: string) => { },
      get() {
        return of([]);
      },
    };

    const costCenterServiceStub = <any>{
      add: (value: any) => { },
      delete(id: string) { return of([]) }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, ScrollDispatchModule, HttpClientTestingModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibraryComponent, ChipPanelComponent, ChipComponent, WbsRowComponent,
        ItemsContainerComponent, ItemRowContainerComponent, ItemFormItemRowComponent, ItemFormCostRowComponent, ItemFormGrandRowComponent,
        CostLibrarySettingsComponent
      ],
      providers: [

        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TwinePersistConfigService, useValue:
          {
            costLibraryURI: "http://localhost:49792/costlibraries",
            unitURI: 'http://localhost:49791/units',
            wbsURI: 'http://localhost:60888/workbreakdowns'
          }
        },
        { provide: CostLibraryService, useFactory: () => costLibrariesServiceStub },
        { provide: CostCenterService, useFactory: () => costCenterServiceStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
});

  it('should create', () => {
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
    let cc = new LibraryDataDto();
    cc.id = '01';
    cc.name = 'Library1';
    cc.notes = '';
    cc.workBreakdownTypeIds = [];
    const Service = TestBed.get(CostLibraryService);
    let svc = spyOn(Service, 'getLibraryForSpreadsheet').and.returnValue(of(cc));

    let wbstypes = new Array<WbsTypeDto>();
    let sys = new WbsTypeDto();
    sys.id = '1';
    sys.name = 'wbsType1';
    wbstypes.push(sys);
    const wbsService = TestBed.get(WbsTypeService);
    let wbssvc = spyOn(wbsService, 'get').and.returnValue(of(wbstypes));

    let wbs = new WbsDto();
    wbs.id = '1';
    wbs.name = 'wbs1';
    let wbses = new Array<WbsDto>().push(wbs);
    const wService = TestBed.get(WbsService);
    let wsvc = spyOn(wService, 'get').and.returnValue(of(wbses));

    let costtypes = new CostTypeVM();
    costtypes.id = '1';
    costtypes.name = 'CT1';
    let cType = new Array<CostTypeVM>().push(costtypes);
    const cService = TestBed.get(CosttypeService);
    let csvc = spyOn(cService, 'getAllCostTypes').and.returnValue(of(cType));

    let unit = new UnitDto();
    unit.id = '1';
    unit.name = 'Unit1';
    let units = new Array<UnitDto>().push(unit);
    const uService = TestBed.get(UnitService);
    let usvc = spyOn(uService, 'get').and.returnValue(of(units));
    expect(component).toBeTruthy();
  });

  // Auto test will cover user interactions

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have buttons
    helper.mustHaveIds(["add-itemButton", "settingsButton", /*"gridonButton",*/ "filterButton", "panelWbsTypes"]);

    // Can't have cost center panel for library w/o pricing
    helper.cantHaveIds([ccpId]);
  });

  it('should have panel with cost centers', () => {
    component.library.costCenters = [];

    const names = ["East", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      component.library.costCenters.push(ccvm);
    });

    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([ccpId, `${ccpId}AddButton`]);

    names.forEach(name => {
      let elem = helper.getById(`${ccpId}-${name}-text`) as HTMLElement;
      expect(elem.innerText).toBe(name);
    });

    // TODO: FIX! onAddingCostCenter seems to have changed.
    // component.onAddingCostCenter();
    // fixture.detectChanges();
    // expect(component.addingCostCenter).toBeTruthy();

    const dto = new CostCenterDto();
    dto.id = dto.name = "Central";
    component.costCenterAdded(dto);

    fixture.detectChanges();
    const newby = helper.getById(`${ccpId}-${dto.name}-text`) as HTMLElement;
    expect(newby).toBeDefined();
    expect(newby.innerText).toBe(dto.name);
  });

  it("can filter by item code with condition", () => {
    const item = new ItemVM();
    item.id = "1";
    item.code = "ABC";

    const filterColumnValues = ["1"];
    let condition = new NoneCondition();

    let result = CostLibraryComponent.filterByItemCode(item, "code", filterColumnValues, condition);
    expect(result).toBeTruthy();

    condition = new StartWithCondition();
    condition.input1 = "a";

    result = CostLibraryComponent.filterByItemCode(item, "code", filterColumnValues, condition);
    expect(result).toBeTruthy();
  });

  it("can filter by cost category", () => {
    const item = new ItemVM();
    item.id = "1";
    item.costs = {};

    const filterColumnValues = ["0", "2"];
    let result = CostLibraryComponent.filterByCostCategory(item, "costs", filterColumnValues);
    expect(result).toBeTruthy();

    item.costs["code1"] = { code: "code1", costType: { id: "2" } as CostTypeVM } as CostVM;
    result = CostLibraryComponent.filterByCostCategory(item, "costs", filterColumnValues);
    expect(result).toBeTruthy();
  });

  it("can update cost types in items", () => {
    const library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];

    let ctVm = new CostTypeVM();
    ctVm.id = "1";
    ctVm.code = "Labor";
    library.systemCostTypes.push(ctVm);

    ctVm = new CostTypeVM();
    ctVm.id = "2";
    ctVm.code = "Other";
    ctVm.isDeleted = true;
    library.systemCostTypes.push(ctVm);

    let item = new ItemVM();
    item.costs = {};
    library.items.push(item);

    item.costs["Labor"] = new CostVM();
    item.costs["Other"] = new CostVM();

    library.updateItemCostTypes();

    expect(library.itemUsesCostTypeByCode("Labor")).toBeTruthy();
    expect(library.itemUsesCostTypeById("2")).toBeTruthy();
  });

  // TODO: Fix
  it('Should set Breadcrumbs', () => {
    let lib = '';
    let cost = new CostVM();
    cost.code = "001";
    cost.costType = new CostTypeVM();
    cost.costType.code = "01:001";
    component.library.items = [];
    let item: ItemVM = new ItemVM();
    item.id = '1';
    item.libraryId = 'L1';
    item.code = 'Labor';
    item.costs = { cost };
    component.library.items.push(item);
    component.library.systemCostTypes = [];


    const library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];

    let ctVm = new CostTypeVM();
    ctVm.id = "1";
    ctVm.code = "Labor";
    library.systemCostTypes.push(ctVm);

    ctVm = new CostTypeVM();
    ctVm.id = "2";
    ctVm.code = "Other";
    ctVm.isDeleted = true;
    library.systemCostTypes.push(ctVm);
    component.library.systemCostTypes = library.systemCostTypes;

    component.setBreadcrumbs(lib);
    let element = document.getElementById("add-itemButton");
    expect(element.focus).toBeTruthy();
  })

  xit('Should Add Item', () => {

    component.library = new LibraryDataVM();
    component.library.systemCostTypes = [];
    component.library.items = new Array();
    component.library.id = "L1";

    let costCenters = new Array<CostCenterVM>();
    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      costCenters.push(ccvm);
    });

    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper, null, null, null);
    component.itemsContainerComponent.currentCostCentersSelected = costCenters;
    component.addItem();
    expect(component.library.items.length).toBe(0);

  });

  it('it should return wbs type suggestion on add', () => {

    component.library.systemWbsTypes = new Array<WbsTypeVM>();
    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "2";
    wbs.name = "wbsType 2";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "3";
    wbs.name = "wbsType 3";
    wbs.isJobCostCategory = true;
    wbs.isOnline = false;
    component.library.systemWbsTypes.push(wbs);

    component.library.wbsTypes = new Array();
    wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.wbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "4";
    wbs.name = "wbsType 2";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.wbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "5";
    wbs.name = "wbsType 3";
    wbs.isJobCostCategory = true;
    wbs.isOnline = false;
    component.library.wbsTypes.push(wbs);

    let value = "s";
    let result = new Array<WbsTypeVM>();
    result = component.getAddWbsTypeSuggestions(value);
    expect(result.length).toBe(1);

    result = [];
    value = "xx";
    result = new Array<WbsTypeVM>();
    result = component.getAddWbsTypeSuggestions(value);
    expect(result.length).toBe(1);
  });

  it('should be able to get cost centers chip details', () => {
    component.library = new LibraryDataVM();
    component.library.costCenters = [];
    component.library.systemCostTypes = [];
    component.library.items = [];
    component.library.id = "L1";
    const names = ["East", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      component.library.costCenters.push(ccvm);
    });

    let result: CostCenterVM[];
    result = component.getChipCostCenters();
    expect(result.length).toBe(2);

  });

  it('should be able to get wbs chip details', () => {
    component.library = new LibraryDataVM();
    component.library.wbsTypes = [];
    component.library.systemCostTypes = [];
    component.library.items = [];
    component.library.id = "L1";
    const names = ["Wbs 1", "Wbs 2"];
    names.forEach(name => {
      let ccvm = new WbsTypeVM();
      ccvm.id = ccvm.name = name;
      component.library.wbsTypes.push(ccvm);
    });

    let result: WbsTypeVM[];
    result = component.getChipWbsTypes();
    expect(result.length).toBe(2);

  });

  it('Should Add WBS Type', () => {
    let wbs: WbsTypeVM;
    component.selectedChipWbsTypes = [];
    component.onWbsTypeAdd(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;

    component.selectedChipWbsTypes = [];
    let cc = new LibraryDataDto();
    cc.id = "01";
    cc.name = "CostLibrary1";
    cc.isOnline = true;
    const Service = TestBed.get(CostLibraryService);
    let svc = spyOn(Service, 'update').and.returnValue(of(cc));

    component.onWbsTypeAdd(wbs);
    fixture.detectChanges();
    expect(component.selectedChipWbsTypes.length).toBe(0);
  });

  it('Should be able to remove WBS Type', () => {
    component.library = new LibraryDataVM();
    component.library.wbsTypes = new Array();
    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.wbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "2";
    wbs.name = "wbsType 2";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;
    component.library.wbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "3";
    wbs.name = "wbsType 3";
    wbs.isJobCostCategory = true;
    wbs.isOnline = false;
    component.library.wbsTypes.push(wbs);

    component.selectedChipWbsTypes = [];
    let cc = new LibraryDataDto();
    cc.id = "01";
    cc.name = "CostLibrary1";
    cc.isOnline = true;
    const Service = TestBed.get(CostLibraryService);
    let svc = spyOn(Service, 'update').and.returnValue(of(cc));
    component.onRemoveWbsType("2");
    expect(component.library.wbsTypes.length).toBe(2);

  })

  it('Should be able to select WBS Type', () => {
    let selection: ChipSelection = new ChipSelection;
    let wbsTypesSelected = ["panelWbsTypes-3", "panelWbsTypes-4"];
    selection.selected = wbsTypesSelected;

    component.library.systemWbsTypes = new Array<WbsTypeVM>();
    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "panelWbsTypes 1";
    component.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "2";
    wbs.name = "panelWbsTypes 2";
    component.library.systemWbsTypes.push(wbs);

    wbs = new WbsTypeVM();
    wbs.id = "3";
    wbs.name = "panelWbsTypes 3";
    component.library.systemWbsTypes.push(wbs);
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
    component.onSelectWbsType(selection);
    expect(component.selectedChipWbsTypes.length).toBe(1);
  })

  it('Should be able to format WBS type to string', () => {
    let wbs = new WbsTypeVM();
    wbs.id = "1";
    wbs.name = "panelWbsTypes 1";
    let result = component.wbsTypeToStringFormatter(wbs);
    expect(result).toBe(wbs.name);
  })

  it('On Adding Cost Center', () => {
    component.library.costCenters = new Array();
    let selectedChip = new ChipSelection();
    selectedChip.selected = ["East", "West"];
    const names = ["North", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      component.library.costCenters.push(ccvm);
    });
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
    let spy = spyOn(component.itemsContainerComponent, 'filterCostCenters')
    component.onSelectCostCenter(selectedChip);
    expect(spy).toHaveBeenCalled();
  })

  it('Should be able to Delete Cost Center', () => {
    component.library.costCenters = [];
    let names = [{ 'id': '1', 'name': "East" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      component.library.costCenters.push(ccvm);
    });
    component.removeCostCenter('1');

    names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      component.library.costCenters.push(ccvm);
    });
    const costCenterService = TestBed.get(CostCenterService);
    let svc = spyOn(costCenterService, 'delete').and.returnValue(of(true));
    component.removeCostCenter('1');
    fixture.detectChanges();
    expect(component.library.costCenters.length).toBe(1);
  });

  // TODO: Fix
  it('On Updating Library', () => {

    let library = new LibraryDataDto();
    library.id = '1';
    library.name = "Lib1";
    library.isOnline = true;
    library.costCenters = [];
    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      library.costCenters.push(ccvm);
    });

    let cc = new CostCenterDto();
    cc.id = '1';
    cc.name = 'South';
    cc.libraryId = 'Lib1';
    const costCenterService = TestBed.get(CostCenterService);
    let svc = spyOn(costCenterService, 'add').and.returnValue(of(cc));

    let value = { library, fieldName: "name", extra: '' };
    component.onLibraryUpdated(value);
    expect(component.library.name == library.name).toBeTruthy();

    let value1 = { library, fieldName: "isOnline", extra: '' };
    component.onLibraryUpdated(value1);
    expect(component.library.isOnline == library.isOnline).toBeTruthy();

    let value2 = { library, fieldName: "costCenters", extra: 'new' };
    component.library.costCenters = [];
    let service = TestBed.get(ChipPanelService);
    let spy = spyOn(service.chipAdded, 'emit');
    component.onLibraryUpdated(value2);
    expect(svc).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  it('On Cost Center Editor Focus Out', () => {
    component.costCenterInput.errorCode = "";
    let service = TestBed.get(ChipPanelService);
    let spy = spyOn(service.doneAdding, 'emit');
    component.onCostCenterEditorFocusOut();
    expect(spy).toHaveBeenCalled();
  });

  it('Should navigate to the URL on enter', () => {
    let event = { keyCode: Key.Space } as KeyboardEvent;
    let url = "/libraries";
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyUpBreadcrumb(event, url);

    expect(routerSpy).toHaveBeenCalled();
  });

  it('Should trigger on Field change', () => {
    let cost = new CostVM();
    cost.code = "001";
    cost.costType = new CostTypeVM();
    cost.costType.code = "01:001";
    component.library.items = [];
    let item: ItemVM = new ItemVM();
    item.id = '1';
    item.libraryId = 'L1';
    item.code = 'Labor';
    item.costs = { cost };
    component.library.items.push(item);
    component.library.systemCostTypes = [];


    let library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];

    let ctVm = new CostTypeVM();
    ctVm.id = "1";
    ctVm.code = "Labor";
    library.systemCostTypes.push(ctVm);

    ctVm = new CostTypeVM();
    ctVm.id = "2";
    ctVm.code = "Other";
    ctVm.isDeleted = true;
    library.systemCostTypes.push(ctVm);
    component.library.systemCostTypes = library.systemCostTypes;

    item = new Item();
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

    library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    const itemRow = new ItemRow(item, library, jobCostCategoryWbsItems);
    let values = { fieldName: "id", newValue: item.id, restored: true };
    let event = { itemRow, item, values };

    let cc = new CostCenterDto();
    cc.id = '1';
    cc.name = 'South';
    cc.libraryId = 'Lib1';

    const costCenterService = TestBed.get(CostLibraryService);
    let svc = spyOn(costCenterService, 'getById').and.returnValue(of(cc));
    component.setBreadcrumbs("");
    component.onItemFieldChanged(event);
    expect(svc).toHaveBeenCalled();
  });

  it('Should triggered on Item Delete', () => {
    let item = new ItemVM();
    item.id = '1';
    item.code = "001";
    item.libraryId = "L1";

    let cc = new CostCenterDto();
    cc.id = '1';
    cc.name = 'South';
    cc.libraryId = 'Lib1';

    let cost = new CostVM();
    cost.code = "001";
    cost.costType = new CostTypeVM();
    cost.costType.code = "01:001";
    component.library.items = [];
    item = new ItemVM();
    item.id = '1';
    item.libraryId = 'L1';
    item.code = 'Labor';
    item.costs = { cost };
    component.library.items.push(item);
    component.library.systemCostTypes = [];


    let library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];

    let ctVm = new CostTypeVM();
    ctVm.id = "1";
    ctVm.code = "Labor";
    library.systemCostTypes.push(ctVm);

    ctVm = new CostTypeVM();
    ctVm.id = "2";
    ctVm.code = "Other";
    ctVm.isDeleted = true;
    library.systemCostTypes.push(ctVm);
    component.library.systemCostTypes = library.systemCostTypes;

    const costCenterService = TestBed.get(CostLibraryService);
    let svc = spyOn(costCenterService, 'getById').and.returnValue(of(cc));
    component.setBreadcrumbs("");
    component.onItemDeleted(item);
    expect(svc).toHaveBeenCalled();

  });

  it('on add WbsType Validator', () => {
    let result = component.addWbsTypeValidator('');
    expect(result).toBeUndefined();
  });

  it('Should add cost center', () => {

    component.costCenterInput.value = "";
    let result = component.addCostCenter();
    expect(result).toBeUndefined();

    component.costCenterInput.value = "New cost center";
    const costCenterService = TestBed.get(CostCenterService);
    let cc = new LibraryDataDto();
    cc.id = "01";
    cc.name = "CostLibrary1";
    cc.isOnline = true;
    let svc = spyOn(costCenterService, 'add').and.returnValue(of(cc));
    component.addCostCenter();
    expect(svc).toHaveBeenCalled();
  });

  it('Should validate CostCenter InputKey', () => {
    component.costCenterInput.value = "Big name for cost center Input validation"
    expect(component.validateCostCenterInputKey()).toBeFalsy();
    expect(component.costCenterInput.errorCode).toBe('chipNameMaxLength');

    component.costCenterInput.value = 'new';
    expect(component.validateCostCenterInputKey()).toBeTruthy();
    expect(component.costCenterInput.errorCode).toBe('');
  });

  it('Should validate CostCenter InputBlur', () => {
    component.library.costCenters = [];

    const names = ["East", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      component.library.costCenters.push(ccvm);
    });
    component.costCenterInput.value = "south";
    component.costCenterInput.dirty = true;
    expect(component.validateCostCenterInputBlur()).toBeTruthy();

    component.costCenterInput.value = "East";
    component.costCenterInput.dirty = true;
    expect(component.validateCostCenterInputBlur()).toBeFalsy();
    expect(component.costCenterInput.errorCode).toBe('costCenterAlreadyExists');

  });

  it('On Modal get Changed', () => {
    component.focusOutHideSidePanel = false;
    component.onModalChanged(true);
    expect(component.focusOutHideSidePanel).toBeFalsy();

    component.onModalChanged(false);
    expect(component.focusOutHideSidePanel).toBeTruthy();
  });

  // it('Should be able to import test data', () => {

  //   let data = new Array<WbsTypeDto>();
  //   // data.id = '01';
  //   // data.name = 'wbsType1';
  //   // data.isOnline = true;
  //   const wbsService = TestBed.get(WbsTypeService);
  //   let svc = spyOn(wbsService, 'get').and.returnValue(of(data));
  //   //let conf=spyOn(component.importTestData,'').and.returnValue(true);
  //   component.importTestData();
  //   expect(svc).toHaveBeenCalled();
  // });

  it('Should toggle Filter', () => {
    let showFilter = component.showFilter;
    component.toggleFilter();
    expect(showFilter == component.showFilter).toBeFalsy();
  });

  it('Should update Search Result', () => {
    const item = new ItemVM();
    item.id = "1";
    item.code = "ABC";
    let itemList = new Array<ItemVM>();
    itemList.push(item);
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper, null, null, null);
    let spy = spyOn(component.itemsContainerComponent, 'itemsFiltered');
    component.updateSearchResult(itemList);
    expect(spy).toHaveBeenCalled();
  })
  // Auto test will cover filtering w/ user interaction
});
