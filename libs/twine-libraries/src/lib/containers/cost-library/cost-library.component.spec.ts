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

import { CostLibraryComponent, LibraryMock } from './cost-library.component';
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
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";
import { LibraryDataVM } from 'apps/twineui/src/app/viewModel/librarydata';
import { ItemVM } from 'apps/twineui/src/app/viewModel/item';
import { NoneCondition, StartWithCondition } from "../../common/filters/filter-conditions"
import { CostVM } from 'apps/twineui/src/app/viewModel/cost';
import { CostTypeVM } from 'apps/twineui/src/app/viewModel/costtype';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { CostDto } from 'apps/twineui/src/app/dto/cost';
import { UnitDto } from "apps/twineui/src/app/dto/unit-dto";

describe(CostLibraryComponent.name, () => {
  let component: CostLibraryComponent;
  let fixture: ComponentFixture<CostLibraryComponent>;
  // Cost center panel id
  const ccpId = "panelCostCenters";

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, ScrollDispatchModule, HttpClientTestingModule, FormsModule],
      // Don't declare TwineCommonModule's components here
      declarations: [
        CostLibraryComponent, ChipPanelComponent, ChipComponent, WbsRowComponent,
        ItemsContainerComponent, ItemRowContainerComponent, ItemFormItemRowComponent, ItemFormCostRowComponent, ItemFormGrandRowComponent,
        CostLibrarySettingsComponent
      ],
      providers: [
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

    names.forEach(name =>{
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

  it("can toggle Filter w/ simple library", () => {
    const dto = new LibraryDataDto();
    dto.id = "54321";
    dto.name = "Simple Lib";
    dto.items = [];
    dto.costCenters = [];

    const names = ["East", "West"];
    names.forEach(name => {
      let ccvm = new CostCenterVM();
      ccvm.id = ccvm.name = name;
      dto.costCenters.push(ccvm);
    });

    let item = new ItemDto();
    item.code = "item1";
    item.libraryId = dto.id;
    item.code = "ABC";
    item.costs = {};
    dto.items.push(item);

    const cost = new CostDto();
    cost.code = "ABC";
    cost.costCenterId = "East";

    item.costs["code1"] = cost;

    const units: UnitDto[] = [];
    let n = 1;
    ["Feet", "Yards", "Miles", "Meters", "Kilometers"].forEach(name => {
      let unit = new UnitDto();
      unit.name = name;
      unit.id = "" + n;
      units.push(unit);
      n++;
    });

    var mock = LibraryMock.createMockLibrary("test");
    component.library = LibraryDataVM.fromDto(dto, mock.systemWbsTypes, mock.systemWbses, mock.systemCostTypes, units);
    component.setBreadcrumbs(dto.name);
    fixture.detectChanges();

    expect(component.library.systemCostTypes.length).toBe(7);

    expect(component.showFilter).toBeFalsy();
    const helper = new TestHelper(fixture.debugElement);
    helper.cantHaveIds(["fcb0", "fcb1"]);

    component.toggleFilter();
    fixture.detectChanges();

    // Simple lib has faster render
    expect(component.showFilter).toBeTruthy();
    helper.mustHaveIds(["fcb0", "fcb1"]);
  });

  // Just for code coverage since createMockLibrary introduces lots of code
  it("can display mock library", () => {
    LibraryMock.createMockLibrary(LibraryDataVM.sampleId);
    fixture.detectChanges();
    expect(component.showFilter).toBeFalsy();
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

    item.costs["code1"] = {code: "code1", costType: {id: "2"} as CostTypeVM} as CostVM;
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

  // Auto test will cover filtering w/ user interaction
});
