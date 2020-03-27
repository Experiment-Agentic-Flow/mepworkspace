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
import { ItemVM } from 'apps/twineui/src/app/viewModel/item';
import { NoneCondition, StartWithCondition } from "../../common/filters/filter-conditions"
import { CostVM } from 'apps/twineui/src/app/viewModel/cost';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { ChipSelection, FilterChipConfig } from '../../components/costlibraries/chip/ChipComponent';
import { CostLibrariesFacade, WbsItemsFacade, UnitsFacade, WbsService } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';
import { WbsTypeService } from 'libs/twine-persist/src/lib/wbses/services/wbstype.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { CosttypeService } from 'libs/twine-persist/src/lib/costtypes/services/costtypes.service';
import { CostCenterService } from 'libs/twine-persist/src/lib/costcenters/services/costcenter.service';
import { RowHelper } from '../../utils/row-helper/row-helper';
import { JsonPatch } from 'libs/twine-persist/src/lib/CrudService';
import { LibraryDataDto } from 'apps/twineui/src/app/dto/librarydata';
import { ChipPanelService } from "../../components/costlibraries/chip-panel/chip-panel-service"

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  const ccpId = "panelCostCenters";

  let library=new LibraryDataDto;
    library.id='1';
    library.name="Lib1";
    library.isOnline=true;
    library.costCenters=[];
    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      library.costCenters.push(ccvm);
    });

  beforeEach(async(() => {

    const costLibrariesServiceStub = <any>{
      getLibraryForSpreadsheet(id: string) {
        return of({ items: undefined });
      },
      getById(id:string) {
        return of({items: undefined})
      },
      update: (id:string, patch:JsonPatch) => { return library; }
    };

    const wbsTypeServiceStub = <any>{
      get() {
        return of([]);
      },
      add: (value:any) => { }
    };

    const costtypeServiceStub = <any>{
      getAllCostTypes() {
        return of([]);
      }
    };

    const wbsServiceStub = <any>{
      get() {
        return of([]);
      },
      add: (value:any) => { }
    };

    const unitsServiceStub = <any>{
      get() {
        return of([]);
      }
    };

    const costCenterServiceStub = <any>{
      add: (value:any) => { },
      delete: (id:string) => { }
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
        // { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        // { provide: CostLibraryService, useFactory: () => costLibrariesServiceStub },
        // { provide: WbsTypeService, useFactory: () => wbsTypeServiceStub },
        // { provide: WbsService, useFactory: () => wbsServiceStub },
        // { provide: CosttypeService, useFactory: () => costtypeServiceStub },
        // { provide: UnitService, useFactory: () => unitsServiceStub },
        // { provide: CostCenterService, useFactory: () => costCenterServiceStub },
        // { provide: TwinePersistConfigService, useValue: {} }
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: TwinePersistConfigService, useValue:
          {
            costLibraryURI:"http://localhost:49792/costlibraries",
            unitURI: 'http://localhost:49791/units',
            wbsURI: 'http://localhost:60888/workbreakdowns'
          }}
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper(), null, null, null);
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
  xit('Should set Breadcrumbs',()=>{
    let lib='';
    component.library.items=[];
    let item:ItemVM=new ItemVM();
    item.id='1';
    item.libraryId='L1';
    item.code='Labor';
    component.library.items.push(item);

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

    component.setBreadcrumbs(lib);
    let element = document.getElementById("add-itemButton");
    expect(element.focus).toBeTruthy();
  })

  xit('Should Add Item', () => {

    component.library = new LibraryDataVM();
    component.library.systemCostTypes = [];
    component.library.items = new Array();
    component.library.id = "L1";

    component.itemsContainerComponent = new ItemsContainerComponent(new RowHelper, null, null, null);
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
    let wbs = new WbsTypeVM();
    component.selectedChipWbsTypes = [];
    component.onWbsTypeAdd(wbs);

    wbs.id = "1";
    wbs.name = "wbsType 1";
    wbs.isJobCostCategory = false;
    wbs.isOnline = true;

    component.selectedChipWbsTypes = [];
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
    component.onSelectCostCenter(selectedChip);
  })

  it('Should be able to Delete Cost Center', () => {
    component.library.costCenters = [];

    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      component.library.costCenters.push(ccvm);
    });

    component.removeCostCenter('1');
    fixture.detectChanges();
    expect(component.library.costCenters.length).toBe(2);
  });

  // TODO: Fix
  xit('On Updating Library',()=>{

    let library=new LibraryDataDto();
    library.id='1';
    library.name="Lib1";
    library.isOnline=true;
    library.costCenters=[];
    const names = [{ 'id': '1', 'name': "East" }, { 'id': '2', 'name': "West" }];
    names.forEach(n => {
      let ccvm = new CostCenterVM();
      ccvm.id = n.id;
      ccvm.name = n.name;
      library.costCenters.push(ccvm);
    });

    let value: { library, fieldName: "name" ,extra:''}
    component.onLibraryUpdated(value);
    expect(component.library.name==library.name).toBeTruthy();

    let value1: { library, fieldName: "isOnline" ,extra:''}
    component.onLibraryUpdated(value1);
    expect(component.library.isOnline==library.isOnline).toBeTruthy();

    let value2: { library, fieldName: "costCenters" ,extra:'new'}
    component.onLibraryUpdated(value1);
    expect(component.library.costCenters==library.costCenters).toBeTruthy();
  });

  // TODO: Fix
  xit('On Cost Center Editor Focus Out',()=>{
    component.costCenterInput.errorCode=null;
    let service=TestBed.get(ChipPanelService);
    let spy=spyOn(service.doneAdding,'emit');
    component.onCostCenterEditorFocusOut();
    expect(spyOn).toHaveBeenCalled();
  })
  // Auto test will cover filtering w/ user interaction
});
