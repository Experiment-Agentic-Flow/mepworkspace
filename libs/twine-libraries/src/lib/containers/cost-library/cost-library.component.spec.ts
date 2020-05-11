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

import { CostCenter as CostCenterVM } from 'libs/twine-libraries/src/lib/models/viewmodel/costcenter';
import { CostLibrarySettingsComponent } from '../../components/costlibraries/cost-library-settings/cost-library-settings.component';
import { CostCenterDto } from 'libs/twine-persist/src/lib/costcenters/models/dto/costcenter';
import { LibraryData as LibraryDataVM } from 'libs/twine-libraries/src/lib/models/viewmodel/librarydata';
import { Item as ItemVM, Item } from 'libs/twine-libraries/src/lib/models/viewmodel/item';
import { NoneCondition, StartWithCondition } from "../../common/filters/filter-conditions"
import { Cost as CostVM } from 'libs/twine-libraries/src/lib/models/viewmodel/cost';
import { CostType as CostTypeVM } from 'libs/twine-libraries/src/lib/models/viewmodel/costtype';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsType as WbsTypeVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype';
import { ChipSelection } from '../../components/costlibraries/chip/ChipComponent';
import { WbsService } from '@hcworkspace/twine-persist';
import { of, throwError } from 'rxjs';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { RowHelper } from '../../utils/row-helper/row-helper';
import { JsonPatch, CrudService } from 'libs/twine-persist/src/lib/CrudService';
import { LibraryDataDto } from 'libs/twine-persist/src/lib/costlibraries/models/dto/librarydata';
import { ChipPanelService } from "../../components/costlibraries/chip-panel/chip-panel-service"
import { Key } from '@grapecity/wijmo';
import { Router } from '@angular/router';
import { Wbs as WbsItem } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { ItemRow } from '../../components/costlibraries/ItemRowContainer/item-row';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { WbsDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbs';
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';
import { CostTypeDto } from 'libs/twine-persist/src/lib/costtypes/models/dto/costtype';
import { cold } from '@nrwl/nx/testing';

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  const ccpId = "panelCostCenters";
  const costCenter: CostCenterVM[] = [];
  const costTypes: CostTypeVM[] = [];
  let systemWbsTypeDtos = Array<WbsTypeDto>();
  let systemWbsDtos = Array<WbsDto>();
  let systemCostTypes = Array<CostTypeDto>();
  let units = Array<UnitDto>();
  let libraryDto = new LibraryDataDto();
  libraryDto.id = '01';
  libraryDto.name = 'Library1';
  libraryDto.notes = '';
  libraryDto.workBreakdownTypeIds = [];
  libraryDto.isOnline = true;

  const names = [{ 'id': '1', 'name': 'East' }, { 'id': '2', 'name': 'West' }];
  names.forEach(name => {
    let ccvm = new CostCenterVM();
    ccvm.id = name.id;
    ccvm.name = name.name;
    costCenter.push(ccvm);
  });

  const cost = new CostVM();
  cost.code = "001";
  cost.costType = new CostTypeVM();
  cost.costType.code = "01:001";

  const item: ItemVM = new ItemVM();
  item.id = '1';
  item.libraryId = 'L1';
  item.code = 'Labor';
  item.costs = { cost };

  let ctVm = new CostTypeVM();
  ctVm.id = "1";
  ctVm.code = "Labor";
  costTypes.push(ctVm);

  ctVm = new CostTypeVM();
  ctVm.id = "2";
  ctVm.code = "Other";
  ctVm.isDeleted = true;
  costTypes.push(ctVm);

  let library = new Array<WbsTypeVM>();
  let wbs = new WbsTypeVM();
  wbs.id = "1";
  wbs.name = "wbsType 1";
  wbs.isJobCostCategory = false;
  wbs.isOnline = true;
  library.push(wbs);

  wbs = new WbsTypeVM();
  wbs.id = "2";
  wbs.name = "wbsType 2";
  wbs.isJobCostCategory = false;
  wbs.isOnline = true;
  library.push(wbs);

  wbs = new WbsTypeVM();
  wbs.id = "3";
  wbs.name = "wbsType 3";
  wbs.isJobCostCategory = true;
  wbs.isOnline = false;
  library.push(wbs);

  let wbsTypeDto = new WbsTypeDto();
  wbsTypeDto.id = '1';
  wbsTypeDto.code = '1_10';
  wbsTypeDto.name = 'Wbs Type 1';
  systemWbsTypeDtos.push(wbsTypeDto);

  let wbsDto = new WbsDto();
  wbsDto.id = '100';
  wbsDto.code = '100_1';
  wbsDto.name = 'General Conditions';
  systemWbsDtos.push(wbsDto);

  let costType = new CostTypeDto();
  costType.id = '1';
  costType.name = 'Labor';
  systemCostTypes.push(costType);

  let unit = new UnitDto();
  unit.id = '1';
  unit.name = 'Labor';
  units.push(unit);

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

    const wbsTypeServiceStub =<any>{
      get([]) {
        return of({ items: undefined });
      }
    }

    const wbsServiceStub =<any>{
      get([]) {
        return of({ items: undefined });
      }
    }

    const costtypeServiceStub =<any>{
      getAllCostTypes() {
        return of({ items: undefined });
      }
    }

    const unitServiceStub =<any>{
      get([]) {
        return of({ items: undefined });
      }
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
        { provide: CostCenterService, useFactory: () => costCenterServiceStub },
        { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        { provide: UnitService, useFactory: () => unitServiceStub },

      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;

    let libraryData = new LibraryDataVM();
    libraryData.items = [];
    let item = new ItemVM();
    item.id = '1';
    item.code = '1';
    libraryData.items.push(item);

    item = new ItemVM();
    item.id = '2';
    item.code = '2';
    libraryData.items.push(item);

    item = new ItemVM();
    item.id = '3';
    item.code = '3';
    libraryData.items.push(item);
    libraryData.systemCostTypes = [];

    component.library = libraryData;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
    expect(component).toBeTruthy();
  });

  // Auto test will cover user interactions
  it('Should check ngOnInit calls', () => {
    let itemsContainerComponent = spyOn(component.itemsContainerComponent, 'libraryLoaded');

    const Service = TestBed.get(CostLibraryService);
    let spy = spyOn(Service, 'getLibraryForSpreadsheet').and.returnValue(of(libraryDto));
    //component.ngOnInit();

    const wbsService = TestBed.get(WbsTypeService);
    let wbssvc = spyOn(wbsService, 'get').and.returnValue(of(systemWbsTypeDtos));
    //component.ngOnInit();

    const wService = TestBed.get(WbsService);
    let wsvc = spyOn(wService, 'get').and.returnValue(of(systemWbsDtos));
    //component.ngOnInit();

    const cService = TestBed.get(CosttypeService);
    let csvc = spyOn(cService, 'getAllCostTypes').and.returnValue(of(systemCostTypes));
    //component.ngOnInit();

    const uService = TestBed.get(UnitService);
    let usvc = spyOn(uService, 'get').and.returnValue(of(units));
    component.ngOnInit();
    expect(csvc).toHaveBeenCalled();
    expect(wsvc).toHaveBeenCalled();
    expect(wbssvc).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
    expect(usvc).toHaveBeenCalled();
    expect(component.selectedChipWbsTypes).toBeDefined();
    expect(itemsContainerComponent).toHaveBeenCalled();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have buttons
    helper.mustHaveIds(["add-itemButton", "settingsButton", /*"gridonButton",*/ "filterButton", "panelWbsTypes"]);

    // Can't have cost center panel for library w/o pricing
    helper.cantHaveIds([ccpId]);
  });

  it('should have panel with cost centers', () => {
    component.library.costCenters = [];
    component.library.costCenters = [...costCenter];
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([ccpId, `${ccpId}AddButton`]);

    names.forEach(name => {
      let elem = helper.getById(`${ccpId}-${name.id}-text`) as HTMLElement;
      expect(elem.innerText).toBe(name.name);
    });

    // TODO: FIX! onAddingCostCenter seems to have changed.
    // component.onAddingCostCenter();
    // fixture.detectChanges();
    // expect(component.addingCostCenter).toBeTruthy();

    const dto = new CostCenterDto();
    dto.id = dto.name = "Central";
    component.library=new LibraryDataVM();
    component.library.items=[];
    component.library.costCenters=[];
    let itemsContainerComponent = spyOn(component.itemsContainerComponent, 'costCenterAdded');
    itemsContainerComponent.and.returnValue();
    component.costCenterAdded(dto);

    fixture.detectChanges();
    const newby = helper.getById(`${ccpId}-${dto.name}-text`) as HTMLElement;
    expect(newby).toBeDefined();
    expect(newby.innerText).toBe(dto.name);
  });

  it("can filter by item code with condition", () => {
    const filterColumnValues = ["1"];
    let condition = new NoneCondition();
    let result = CostLibraryComponent.filterByItemCode(item, "library", filterColumnValues, condition);
    expect(result).toBeFalsy();

    result = CostLibraryComponent.filterByItemCode(item, "code", filterColumnValues, condition);
    expect(result).toBeTruthy();

    condition = new StartWithCondition();
    condition.input1 = "a";

    result = CostLibraryComponent.filterByItemCode(item, "code", filterColumnValues, condition);
    expect(result).toBeFalsy();
  });

  it("can filter by cost category", () => {
    const itemVM = new ItemVM();
    itemVM.id = "1";
    itemVM.costs = {};

    const filterColumnValues = ["0", "2"];
    let result = CostLibraryComponent.filterByCostCategory(itemVM, "costs", filterColumnValues);
    expect(result).toBeTruthy();

    itemVM.costs["code1"] = { code: "code1", costType: { id: "2" } as CostTypeVM } as CostVM;
    result = CostLibraryComponent.filterByCostCategory(itemVM, "costs", filterColumnValues);
    expect(result).toBeTruthy();
  });

  it("else part - can filter by cost category", () => {
    const itemVM = new ItemVM();
    itemVM.id = "1";
    itemVM.costs = {};

    const filterColumnValues = [];
    itemVM.costs["code1"] = { code: "code1", costType: { id: "2" } as CostTypeVM } as CostVM;
    let result = CostLibraryComponent.filterByCostCategory(itemVM, "costs", filterColumnValues);
    expect(result).toBeFalsy();
  });

  it("can update cost types in items", () => {
    const library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];

    library.systemCostTypes = costTypes;
    library.items.push(item);

    item.costs["Labor"] = new CostVM();
    item.costs["Other"] = new CostVM();

    library.updateItemCostTypes();

    expect(library.itemUsesCostTypeByCode("Labor")).toBeTruthy();
    expect(library.itemUsesCostTypeById("2")).toBeTruthy();
  });

  it('Should set Breadcrumbs', () => {
    let lib = '';
    component.library.items = [];
    item.costs = {};
    component.library.items.push(item);
    component.library.systemCostTypes = [];

    const library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];
    library.systemCostTypes = costTypes;
    component.library.systemCostTypes = library.systemCostTypes;

    component.setBreadcrumbs(lib);
    let element = document.getElementById("add-itemButton");
    expect(element.focus).toBeTruthy();
  })

  it('Should Add Item', () => {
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

    let addItemSpy = spyOn(component.itemsContainerComponent, 'addItemRow');
    addItemSpy.and.returnValue(true);

    // component.itemsContainerComponent.currentCostCentersSelected = [...costCenter];
    // component.itemsContainerComponent.library = new LibraryDataVM();
    // component.itemsContainerComponent.library.costCenters = [...costCenter];
    component.addItem();
    expect(component.library.items.length).toBe(1);

    // Else part
    addItemSpy.and.returnValue(false);
    component.addItem();
    expect(component.library.items.length).toBe(1);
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
    let costCenters = new Array();
    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      costCenters.push(ccvm);
    });

    component.library = new LibraryDataVM();
    component.library.costCenters = [];
    component.library.systemCostTypes = [];
    component.library.items = [];
    component.library.id = "L1";
    component.library.costCenters = [...costCenter];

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

    const Service = TestBed.get(CostLibraryService);
    let svc = spyOn(Service, 'update').and.returnValue(of(libraryDto));
    component.library.wbsTypes = [];
    component.library.wbsTypes = library;

    component.onWbsTypeAdd(wbs);
    fixture.detectChanges();
    expect(component.selectedChipWbsTypes.length).toBe(1);
  });

  it('Should not Add WBS Type if pending wbs type is exist', () => {
    component.pendingAddWbsTypeIds = ['1', '2'];
    let wbs = new WbsTypeVM();
    wbs.id = '1';
    const Service = TestBed.get(CostLibraryService);
    let svc = spyOn(Service, 'update').and.returnValue(of(libraryDto));
    component.onWbsTypeAdd(wbs);
    expect(svc).not.toHaveBeenCalled();
  });

  it('Should be able to remove WBS Type', () => {
    component.library = new LibraryDataVM();
    component.library.wbsTypes = new Array();

    component.library.wbsTypes = library;

    component.selectedChipWbsTypes = library;

    const Service = TestBed.get(CostLibraryService);
    spyOn(Service, 'update').and.returnValue(of(libraryDto));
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
    selectedChip.selected = [];
    component.library.costCenters = [...costCenter];
    selectedChip.selected.push("1");

    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
    let spy = spyOn(component.itemsContainerComponent, 'filterCostCenters')
    component.onSelectCostCenter(selectedChip);
    expect(spy).toHaveBeenCalled();

    selectedChip.selected.push("");
    component.onSelectCostCenter(selectedChip);
  })

  it('Should be able to Delete Cost Center', () => {
    component.library.costCenters = [];
    component.library.costCenters = [...costCenter];
    component.removeCostCenter('1');

    component.library.costCenters = [];
    let names = [{ 'id': '1', 'name': "East" }];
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
    expect(component.library.costCenters.length).toBe(0);
  });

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
    component.library=new LibraryDataVM();
    component.library.items=[];
    component.library.costCenters=[];

    const costCenterService = TestBed.get(CostCenterService);
    let svc = spyOn(costCenterService, 'add').and.returnValue(of(library));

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

    // else part
    const undefinedValue = { library: undefined, fieldName: '', extra: '' };
    component.onLibraryUpdated(undefinedValue);
  });

  it('On Cost Center Editor Focus Out', () => {
    component.costCenterInput.errorCode = "";
    let service = TestBed.get(ChipPanelService);
    let spy = spyOn(service.doneAdding, 'emit');
    component.onCostCenterEditorFocusOut();
    expect(spy).toHaveBeenCalled();
  });

  it('On Cost Center Editor should get Focus Out if cost center input has error', () => {
    component.costCenterInput.errorCode = "something went wrong";
    component.costCenterInput.hasError;
    let service = TestBed.get(ChipPanelService);
    let spy = spyOn(service.doneAdding, 'emit');
    component.onCostCenterEditorFocusOut();
    expect(spy).not.toHaveBeenCalled();
  });

  it('Should navigate to the URL on enter', () => {
    let event = { keyCode: Key.Space } as KeyboardEvent;
    let url = "/libraries";
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyUpBreadcrumb(event, url);

    expect(routerSpy).toHaveBeenCalled();
  });

  it('else part - Should navigate to the URL on enter', () => {
    let event = { keyCode: Key.Up } as KeyboardEvent;
    let url = "/libraries";
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyUpBreadcrumb(event, url);

    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('Should trigger on Field change', () => {
    component.library.items = [];
    component.library.items.push(item);
    component.library.systemCostTypes = [];

    let library = new LibraryDataVM();
    library.systemCostTypes = [];
    library.items = [];
    library.systemCostTypes = costTypes;

    component.library.systemCostTypes = library.systemCostTypes;

    let item1 = new ItemVM();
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

    library = new LibraryDataVM();
    library.id = "L1";
    library.name = "Library 1";

    const itemRow = new ItemRow(item1, library, jobCostCategoryWbsItems);
    let values = { fieldName: "id", newValue: item1.id, restored: true };
    let event = { itemRow, item: item1, values };

    const costCenterService = TestBed.get(CostLibraryService);
    let svc = spyOn(costCenterService, 'getById').and.returnValue(of(libraryDto));
    component.setBreadcrumbs("");
    component.onItemFieldChanged(event);
    expect(svc).toHaveBeenCalled();

    values = { fieldName: "code", newValue: item1.id, restored: true };
    event = { itemRow, item: item1, values };
    component.setBreadcrumbs("");
    component.onItemFieldChanged(event);
    expect(svc).toHaveBeenCalled();
  });

  it('on add WbsType Validator', () => {
    let result = component.addWbsTypeValidator('');
    expect(result).toBeUndefined();
  });

  it('Should add cost center', () => {
    component.library=new LibraryDataVM();
    component.library.items=[];
    component.library.costCenters=[];

    component.costCenterInput.value = "";
    let result = component.addCostCenter();
    expect(result).toBeUndefined();

    component.costCenterInput.value = "New cost center";
    const costCenterService = TestBed.get(CostCenterService);
    let svc = spyOn(costCenterService, 'add').and.returnValue(of(libraryDto));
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
    component.library.costCenters = [...costCenter];

    component.costCenterInput.value = "south";
    component.costCenterInput.dirty = true;
    expect(component.validateCostCenterInputBlur()).toBeTruthy();

    component.costCenterInput.value = "East";
    component.costCenterInput.dirty = true;
    expect(component.validateCostCenterInputBlur()).toBeFalsy();
    expect(component.costCenterInput.errorCode).toBe('costCenterAlreadyExists');

    component.costCenterInput.dirty = false;
    component.validateCostCenterInputBlur();
  });

  it('On Modal get Changed', () => {
    component.focusOutHideSidePanel = false;
    component.onModalChanged(true);
    expect(component.focusOutHideSidePanel).toBeFalsy();

    component.onModalChanged(false);
    expect(component.focusOutHideSidePanel).toBeTruthy();
  });

  it('Should toggle Filter', () => {
    let showFilter = component.showFilter;
    component.toggleFilter();
    expect(showFilter == component.showFilter).toBeFalsy();
  });

  it('Should update Search Result', () => {
    let itemList = new Array<ItemVM>();
    itemList.push(item);
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper, null, null, null);
    let spy = spyOn(component.itemsContainerComponent, 'itemsFiltered');
    component.updateSearchResult(itemList);
    expect(spy).toHaveBeenCalled();
  });

  it('else part for subject in ngOnDestroy()', () => {
    component.sub = undefined;
    component.ngOnDestroy();
    expect(component.sub).toBeUndefined();
  });

  it('should catchError when an error happens - ngOnInit()', () => {
    let error = "Error getting library";
    const Service = TestBed.get(CostLibraryService);
    spyOn(Service, 'getLibraryForSpreadsheet').and.returnValue(throwError(error));
    spyOn(window.console, 'log').and.returnValue(<any>{ log: error });
    component.ngOnInit();
    expect(window.console.log).toHaveBeenCalledWith(error, error);
  });

  it('should catchError when an error happens - onLibraryUpdated', () => {
    let error = "Error adding cost center";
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

    const costCenterService = TestBed.get(CostCenterService);
    const response = cold("#", null, { error: 'Error' })
    const spy = spyOn(costCenterService, 'add').and.returnValue(response);
    spyOn(window.console, 'log').and.returnValue(<any>{ log: error });
    component.library=new LibraryDataVM();
    component.library.items=[];
    component.library.costCenters=[];

    let value = { library, fieldName: "costCenters", extra: 'new' };
    component.onLibraryUpdated(value);

    expect(spy).toHaveBeenCalled();
  });

  it('should add item field change', () => {
    component.setBreadcrumbs('1');
    component.showFilter = true;
    fixture.detectChanges();

    let change: object = { 'values': { 'fieldName': 'id' }, 'item': { 'id': '1' } };
    component.onItemFieldChanged(change);

    change = { 'values': { 'fieldName': 'id' }, 'item': { 'id': '1000000' } };
    component.onItemFieldChanged(change);

    expect(component.dataItemCode.filterComponent.originalRecordSrc.length).toBeGreaterThan(0);

    change = { 'values': { 'fieldName': 'code', 'oldValue': '1' }, 'item': { 'id': '1' } };
    component.onItemFieldChanged(change);

    change = { 'values': { 'fieldName': 'costTypes' }, 'item': { 'id': '1' } };
    component.onItemFieldChanged(change);
  });

  it('should delete item', () => {
    component.setBreadcrumbs('1');
    component.showFilter = true;
    fixture.detectChanges();

    let item = new ItemVM();
    item.code = '1';
    item.id = '1';
    component.onItemDeleted(item);

    item = new ItemVM();
    item.code = 'code';
    component.onItemDeleted(item);

    expect(component.dataItemCode.filterComponent.originalRecordSrc.length).toBeGreaterThan(0);
  });

  it('should catchError when an error happens when add cc using costCenterService', () => {
    let error = "Error adding cost center";
    component.costCenterInput.value = "New cost center";
    const costCenterService = TestBed.get(CostCenterService);
    const response = cold("#", null, { error: 'Error' })
    const spy = spyOn(costCenterService, 'add').and.returnValue(response);
    spyOn(window.console, 'log').and.returnValue(<any>{ log: error });

    component.addCostCenter();
    expect(spy).toHaveBeenCalled();
  });

  it('should catchError when an error happens when remove cc using costCenterService', () => {
    let error = "Error deleting cost center";
    component.library.costCenters = costCenter;
    const costCenterService = TestBed.get(CostCenterService);
    const response = cold("#", null, { error: 'Error' })
    const spy = spyOn(costCenterService, 'delete').and.returnValue(response);
    spyOn(window.console, 'log').and.returnValue(<any>{ log: error });

    component.removeCostCenter('1');

    let costCenters = Array<CostCenterVM>();
    let ccvm = new CostCenterVM();
    ccvm.id = '1';
    ccvm.name = "East";
    costCenters.push(ccvm);

    component.library.costCenters = costCenters;
    component.removeCostCenter('1');
    expect(spy).toHaveBeenCalled();
  });

  afterAll(() => {
    //TestBed.resetTestingModule();
  });
  
});
