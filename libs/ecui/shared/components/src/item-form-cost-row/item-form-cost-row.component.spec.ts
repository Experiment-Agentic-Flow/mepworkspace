import { EventEmitter, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
// Use this instead of HttpClientModule, or you may get Uncaught [object Object]
// See https://stackoverflow.com/questions/48101519/karma-start-fails-headlesschrome-error-uncaught-object-object
import { HttpClientTestingModule } from '@angular/common/http/testing';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ItemFormCostRowComponent } from './item-form-cost-row.component';

//TODO: Import should start with @hcworkspace/ecui/
import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';

import { Cost as CostItem, CostLibraryItemService, MockCostLibraryItemService, Item } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Wbs as WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/feature';
import { Observable, of, throwError } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Estimate, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';
import { ItemRow, ItemRowCollections, ItemUpdate } from '@hcworkspace/ecui/shared/cost-library/feature';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { UiCommonModule } from '../../../../ui-common/src/lib/ui-common.module';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { DataEntryMode, DataType, FieldPath, FormatParse, Undefined } from '@hcworkspace/ecui/utils-common';
import { BsComponentModalComponent, DataEntryInfo, DataEntryLogic, SnackbarService, TextInputLogic, TrackableChangeUpdate } from '@hcworkspace/ecui/ui-common';
import { UnitBase, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { LabEqRateTableDto, LabEqType, LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDataLoader , LabEqAllData, ChooseCrewComponent, ChooseCrewResult} from '@hcworkspace/ecui/shared/labor-equip-databases/feature';

describe(ItemFormCostRowComponent.name, () => {
  let component: ItemFormCostRowComponent;
  let fixture: ComponentFixture<ItemFormCostRowComponent>;
  const testRate = 40;
  const testProd = 2;
  const testUnitCost = 80;
  const costCenterName = 'Central';
  const mockService = new MockCostLibraryItemService();

  beforeEach(async () => {
    const createComponentStub = <any>{};
    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      }
    };
    spyOn(localStorage, 'getItem')
      .and.callFake(mockLocalStorage.getItem);
    spyOn(localStorage, 'setItem')
      .and.callFake(mockLocalStorage.setItem);

    await TestBed.configureTestingModule({
      declarations: [ItemFormCostRowComponent, ChooseCrewComponent],
      imports: [RouterTestingModule, FormsModule, UiCommonModule, HttpClientTestingModule],
      providers: [
        { provide: Store },
        { provide: ItemFormCostRowComponent, useFactory: () => createComponentStub },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://service/costlibraries' } },
        { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormCostRowComponent);
    component = fixture.componentInstance;

    component.itemService = mockService as unknown as CostLibraryItemService;

    // https://angular.io/guide/testing#component-with-inputs-and-outputs

    // set up inputs and outputs
    const fieldChanged = new EventEmitter<TrackableChangeUpdate>();
    const costItem = new CostItem();
    const jobCostCategoryWbsItems: WbsItem[] = [];
    const item = new Item();
    item.id = '1';
    item.costs = {};
    item.wbses = {};

    // wireup the costitem
    //const costType = new CostType();
    const costType = CostTypeTemplates.getMockCostTypes()[1];
    costType.displayNameUnit = 'cm';

    // costType.id = "1";
    // costType.code = "Equipment";
    // costType.name = "Equipment";
    // costType.displayNameConversion = "Productivity";
    // costType.displayNameRate = "Rate";
    // costType.displayNameUnitCost = "Unit Cost";

    const costCenter = new CostCenter();

    costCenter.id = '1';
    costCenter.name = costCenterName;

    costItem.costCenter = costCenter;

    costItem.costType = costType;

    costItem.rate = testRate;
    costItem.conversion = testProd;
    costItem.unitCost = testUnitCost;
    costItem.unit = '11';
    costItem.jobCostCategory = new WbsItem();

    const key = CostType.composeCostKey(costType, costCenter);
    item.costs[key] = costItem;

    // assign inputs and outputs
    component.item = item;
    component.costItem = costItem;
    component.jobCostCategoryWbsItems = jobCostCategoryWbsItems;
    //component.fieldChanged = fieldChanged;
    const collections: ItemRowCollections = {
      labEqDbs: [],
      wbsTypes: [],
      costCenters: [],
      systemCostTypes: [costType],
      keyQuantityTypes: [],
      formulas: [],
      units: [new UnitWithCode('1',new UnitBase('unit','type','unit type',1,1))]
    } as ItemRowCollections;
    component.itemRow = new ItemRow(item, collections, []);

    component.initFromInputs();
    component.initFromUpdated();

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      costItem: new SimpleChange(undefined, costItem, true)
    });

    const elem = document.createElement('div');
    elem.className = "show";
    spyOn(document, 'getElementById').and.returnValue(elem);
  });

  it('should create', () => {
    
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(component.dataEntryLogics.length).toBeGreaterThan(0);
  });

  it("should load choose crew dropdown data on ngAfterViewInit",()=>{
    let db = {
      id: "1", name: "labor", type: LabEqType.Labor, isDeleted: false, lastModified: new Date()
    }
    let rateTable = new LabEqRateTableDto();
    rateTable.id = "rt1";
    rateTable.databaseId = "1";
    rateTable.name = "rt1";

    component.labEqData = {crews: [], databases: [db], rateTableMembers: [], rateTables: [rateTable], trades: []};
    
    const chooseCrewComponent = jasmine.createSpyObj('ChooseCrewComponent', ['state', 'showSelectedValues']);
    const stateInit = jasmine.createSpy('state.init');
    const stateLoad = jasmine.createSpy('state.loadData');
    chooseCrewComponent.state.init = stateInit;
    chooseCrewComponent.state.loadData = stateLoad;
    chooseCrewComponent.loadData = ()=> {};
    component.chooseCrewComponent = chooseCrewComponent;
    
    let spy = spyOn(component.chooseCrewComponent,'loadData');

    component.ngAfterViewInit();
    expect(spy).toHaveBeenCalled();
  })
  it('should display required UI items', () => {
    fixture.detectChanges();
    const helper = new TestHelper(fixture.debugElement);
    // Must have elements for data entry logic
    component.dataEntryLogics.forEach(logic => {
      const elem = helper.getById(logic.id);
      expect(elem).toBeDefined();
    });
  });

  it('should have element with earlier loaded value', () => {
    const helper = new TestHelper(fixture.debugElement);
    //const nameof = <T>(name: keyof T) => name;
    const id = component.generateElementId(FieldPath.nameof<CostItem>('rate'));
    const input = helper.getById<HTMLInputElement>(id);
    expect(input).toBeDefined();

    fixture.detectChanges();

    if (input) {
      const text = input.attributes['ng-reflect-model'].value;
      expect(text).toBeDefined();

      const rate = FormatParse.parseIntegerFromFormat(text, 'V12');;

      expect(rate).toBe(testRate);
    }
  });

  it('should recalculate', () => {
    const helper = new TestHelper(fixture.debugElement);
    const idRate = component.generateElementId(FieldPath.nameof<CostItem>('rate'));
    const inputRate = helper.getById<HTMLInputElement>(idRate);
    expect(inputRate).toBeDefined();

    //component.dataEntryLogics.forEach(del => console.log("dataEntryLogics: '" + del.dataEntryInfo.fieldName + "'"));

    const idUnitCost = component.generateElementId(FieldPath.nameof<CostItem>('unitCost'));
    const logicuc = component.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>("unitCost"));
    //console.log('logic field uc: ', logicuc.dataEntryInfo.fieldName);
    component.costItem.unitCost = testUnitCost;
    logicuc.textInputLogic.setInitialValue(testUnitCost);

    let logicp = component.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>("conversionByUnit") );

    if (logicp) {
      component.costItem.conversionByUnit = testProd;
    } else {
      logicp = component.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>("conversion") );
    //console.log('logic field p: ', logicp.dataEntryInfo.fieldName);
      component.costItem.conversion = testProd;
    }

    logicp.textInputLogic.setInitialValue(testProd);

    const logicRate = component.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>("rate"));
    //console.log('logic field: ', logicRate.dataEntryInfo.fieldName);
    component.costItem.rate = testRate;
    logicRate.textInputLogic.setInitialValue(testRate);

    //console.log('component.costItem.rate: ', component.costItem.rate);
    //console.log('component.costItem.conversion: ', component.costItem.conversion);
    //console.log('component.costItem.unitCost: ', component.costItem.unitCost);
    expect(component.costItem.rate).toBe(testRate);
    expect(component.costItem.conversion).toBe(testProd);
    expect(component.costItem.unitCost).toBe(testUnitCost);

    logicRate.textInputLogic.setValueDirect(testRate * 2);

    logicRate.onEditCompleted(idRate, true);

    //console.log('component.costItem.rate: ', component.costItem.rate);
    //console.log('component.costItem.conversion: ', component.costItem.conversion);
    //console.log('component.costItem.unitCost: ', component.costItem.unitCost);
    expect(component.costItem.rate).toBe(testRate * 2);
    expect(component.costItem.conversion).toBe(testProd);
    expect(component.costItem.unitCost).toBe(component.costItem.rate * component.costItem.conversion);

    mockService.returnErrors = true;

    const oldValue = component.costItem.rate;
    logicRate.textInputLogic.setValueDirect(oldValue * 3);
    logicRate.onEditCompleted(idRate, true);
    expect(component.costItem.rate).toBe(oldValue);

    mockService.returnErrors = false;

    logicuc.textInputLogic.setValueDirect('not a number');
    logicuc.onEditCompleted(idUnitCost, true);
    expect(logicuc.textInputLogic.errorCode).toBeTruthy();

    logicRate.textInputLogic.setValueDirect(99999);
    logicRate.onEditCompleted(idRate, true);
    expect(logicuc.textInputLogic.errorCode).toBeFalsy();
  });

  it('should generateElementId', () => {
    component.itemRow.item.id = '1234567890';

    let id = component.generateElementId('rate');
    expect(id).toContain('item:1234567890:');
    let foundCC = id.indexOf(costCenterName) >= 0;
    expect(foundCC).toBeTruthy();

    component.itemRow.item = undefined;

    id = component.generateElementId('rate');
    expect(id).toContain('item::');

    component.costItem.costCenter = undefined;
    id = component.generateElementId('rate');
    foundCC = id.indexOf(costCenterName) >= 0;
    expect(foundCC).toBeFalsy();
  });

  it('should handle no costcenter in label', () => {
    component.costItem.costCenter = undefined;
    component.costItem.unit = undefined;
    component.initFromInputs();
    const foundCC = component.label.indexOf(costCenterName) >= 0;
    expect(foundCC).toBeFalsy();

    component.costItem = undefined;
    component.initFromInputs();

  });

  it('should handle Material, which will add takeoff unit, and jcc', () => {
    const costItem = new CostItem();
    const jobCostCategoryWbsItems: WbsItem[] = [];
    const item = new Item();
    item.id = '1';
    item.costs = {};
    item.wbses = {};

    // use material because it has a unit, and that will exercise some code
    const costType = CostTypeTemplates.getMockCostTypes()[2];

    const costCenter = new CostCenter();

    costCenter.id = '1';
    costCenter.name = costCenterName;

    costItem.costCenter = costCenter;

    costItem.costType = costType;

    costItem.rate = testRate;
    costItem.conversion = testProd;
    costItem.unitCost = testUnitCost;
    costItem.unit = 'cm';

    const key = CostType.composeCostKey(costType, costCenter);
    item.costs[key] = costItem;

    component.item = item;
    component.costItem = costItem;

    // this will execise some code with JobCostCodes
    const jcc = new WbsItem();
    jcc.name = 'dummy';
    jcc.code = 'dummy';
    component.jobCostCategoryWbsItems = [jcc];

    const collections: ItemRowCollections = {
      labEqDbs: [],
      wbsTypes: [],
      costCenters: [],
      systemCostTypes: [costType],
      keyQuantityTypes: [],
      formulas: [],
      units: [ UnitWithCode.createBasic('1','cm', 'cm', '')]
    } as ItemRowCollections;
    component.itemRow = new ItemRow(item, collections, []);

    const snackbarService = TestBed.inject(SnackbarService);
    const spy = spyOn(snackbarService, 'show');

    component.initFromInputs();

    const logicUnit = component.dataEntryLogics.firstOrDefault(
      del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('unitCost')
    );
    expect(logicUnit).toBeTruthy();
    expect(logicUnit.showPlaceHolders).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    // check that the costcentername is
    const foundName = component.label.indexOf(costType.name) >= 0;
    expect(foundName).toBeTruthy();
  });

  it('should handle Labor, which willhave button', () => {
    const costItem = new CostItem();
    const jobCostCategoryWbsItems: WbsItem[] = [];
    const item = new Item();
    item.id = '1';
    item.costs = {};
    item.wbses = {};

    const costType = CostTypeTemplates.getMockCostTypes()[1];

    const costCenter = new CostCenter();

    costCenter.id = '1';
    costCenter.name = costCenterName;

    costItem.costCenter = costCenter;

    costItem.costType = costType;

    costItem.rate = testRate;
    costItem.conversion = testProd;
    costItem.unitCost = testUnitCost;
    costItem.unit = 'cm';

    const key = CostType.composeCostKey(costType, costCenter);
    item.costs[key] = costItem;

    component.item = item;
    component.costItem = costItem;

    // this will execise some code with JobCostCodes
    const jcc = new WbsItem();
    jcc.name = 'dummy';
    jcc.code = 'dummy';
    component.jobCostCategoryWbsItems = [jcc];

    const collections: ItemRowCollections = {
      labEqDbs: [],
      wbsTypes: [],
      costCenters: [],
      systemCostTypes: [costType],
      keyQuantityTypes: [],
      formulas: [],
      units: [ UnitWithCode.createBasic('1','cm', 'cm', '')]
    } as ItemRowCollections;
    component.itemRow = new ItemRow(item, collections, []);

    const snackbarService = TestBed.inject(SnackbarService);
    const spy = spyOn(snackbarService, 'show');

    component.initFromInputs();

    const logicUnit = component.dataEntryLogics.firstOrDefault(
      del => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('unitCost')
    );
    expect(logicUnit).toBeTruthy();
    expect(logicUnit.showPlaceHolders).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    // check that the costcentername is
    const foundName = component.label.indexOf(costType.name) >= 0;
    expect(foundName).toBeTruthy();
  });

  it('should handle estimate cost item', () => {
    const estimate = new Estimate('', '');

    EstimateDataSource.buildMockEstimate(estimate);

    const item = estimate.estimateItems.getAll()[0];
    const costItem = item.costItemsByCode[Object.keys(item.costItemsByCode)[0]];
    component.item = item;
    component.costItem = (costItem as any) as CostItem;
    component.costItem.unit = '1';

    //console.log('est cost item : ' + JSON.stringify(component.costItem.toDto()));

    const collections: ItemRowCollections = {
      labEqDbs: [],
      wbsTypes: [],
      costCenters: [],
      systemCostTypes: [component.costItem.costType],
      keyQuantityTypes: [],
      formulas: [],
      units: [new UnitWithCode('1',new UnitBase('unit','type','unit type',1,1))]
    } as ItemRowCollections;
    component.itemRow = new ItemRow(item, collections, []);

    component.initFromInputs();
    component.languageChanged();

    component.costItem.costType.conversionFlags = 1;
    component.initFromInputs();
    const oldValue = component.costItem.unitCost;
    const logicUC = component.dataEntryLogics.firstOrDefault(del => del.dataEntryInfo.fieldName === 'unitCost');
    const idUC = component.generateElementId(FieldPath.nameof<CostItem>('unitCost'));
    logicUC.textInputLogic.setValueDirect(oldValue * 3);
    logicUC.onEditCompleted(idUC, true);
    expect(component.costItem.unitCost).toBe(oldValue * 3);
  });

  it('Should init from updated', () => {
    const costItem = new CostItem();
    costItem.code = '1';
    component.costItem = costItem;

    const updatedItem = new ItemUpdate<CostItem>();
    component.updated$ = new Observable();
    updatedItem.item = costItem;
    updatedItem.fieldName = 'costs.costCenterId';

    updatedItem.item.code = '1_1';
    component.updated$ = of(updatedItem);
    component.itemRow.costItemUpdated$ = of(updatedItem);
    component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });

    updatedItem.fieldName = 'conversion';
    component.updated$ = of(updatedItem);
    component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });
    expect(updatedItem.item).toBe(component.costItem);

    costItem.costType = new CostType();
    costItem.costType.costCategory = "labor";
    updatedItem.fieldName = 'conversionAdjusted';
    component.updated$ = of(updatedItem);
    component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });

    const ci = new CostItem();
    component.costItem = ci;
    fixture.detectChanges();
    component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });
    expect(updatedItem.item).not.toBe(component.costItem);
  });

  it('should handle no costType and set up prod units', () => {
    component.costItem.costType.conversionFlags = null;
    fixture.detectChanges();
    component.initFromInputs();

    expect(component.prodUnits.length).toBeGreaterThan(0);
  });

  it('Should not setup prod units and job cost category if the data entry logic is undefined', () => {
    component.setUpProdUnits(undefined);
    component.setupJobCostCategory(undefined);
    expect(component.prodUnits.length).toBe(2);

    const data = new DataEntryLogic('1','new',new DataEntryInfo(DataEntryMode.ComboBox,'',DataType.String, ''),undefined);
    component.setupJobCostCategory(data);
    expect(data.comboBoxSelectedId).toBeUndefined();

    component.costItem.jobCostCategory = undefined;
    component.setupJobCostCategory(data);
    expect(data.comboBoxSelectedId).toEqual('');
  });

  it('init From Updated',()=>{
    component.updated$ = new Observable();
    component.initFromUpdated();

    component.updated$ = throwError("error");
    component.initFromUpdated();
    
    component.updated$ = undefined;
    component.itemRow = new ItemRow(new Item(), undefined, undefined);
    component.itemRow.costItemUpdated$ = undefined;
    component.initFromUpdated();
    expect(component.updated$).toBeUndefined();
  });

  it("should clear Field Errors",()=>{
    component.itemRow.errorIds = [];
    component.dataEntryLogics[0].textInputLogic = new TextInputLogic();
    component.dataEntryLogics[0].textInputLogic.errorCode === 'fieldMustBeNumeric';

    component.clearFieldErrors([component.dataEntryLogics[0].dataEntryInfo.fieldName]);

    component.fieldChanged = undefined;
    component.itemServiceUpdateSuccess('',1, new TrackableChangeUpdate('','','',''), null);

    const costItem = new CostItem();
    costItem.conversionByUnitIsInverted = true;
    expect(component.getProdUnitId(costItem)).toEqual(component.prodUnits[1].id);

  });

  it("should show Crew Selection Modal on button click",()=>{

    component.chooseCrewDialog = new BsComponentModalComponent();
    let crewSpy = spyOn(component.chooseCrewDialog,'show');
    component.showCrewSelectionModal('','', null,null);
    expect(crewSpy).toHaveBeenCalled();

  });

  it("should get choose Crew Dialog Style",()=>{
    expect(component.chooseCrewDialogStyle).toEqual({ width: '800px', left: 'calc(50% - 400px)', height: '500px', top: 'calc(50% - 250px)' });
  });

  it("should hide Choose Crew",()=>{
    component.chooseCrewDialog = new BsComponentModalComponent();
    let crewSpy = spyOn(component.chooseCrewDialog,'hide');
    component.hideChooseCrew();
    expect(crewSpy).toHaveBeenCalled();
  });

  it("should assign Chosen Crew and rate on ok",()=>{
    let chooseCrewResult : ChooseCrewResult = {
      databaseId: '1',
      crewCode: 'crew',
      rateTableName: 'rt1',
      rateTableColumnName: 'rtc1',
      rate: 5
    };
    component.chooseCrewDialog = new BsComponentModalComponent();
    let crewSpy = spyOn(component.chooseCrewDialog,'hide');

    let crewData = new DataEntryInfo(DataEntryMode.TextInput, 'crew', 1, "Crew", '123px', '', '', undefined, true);
    let rateData = new DataEntryInfo(DataEntryMode.TextInput, 'rate', 1, "rate", '123px', '', '', undefined, true);

    component.dataEntryLogics.push(new DataEntryLogic('1','new', crewData, ()=>{}));
    component.dataEntryLogics.push(new DataEntryLogic('1','3', rateData, ()=>{}));
    localStorage.setItem("selectedCostItemId", "item:1:cost:labor_Central:selectCrew");

    const crewElement = document.createElement('input');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(crewElement as any);

    let costItem = new CostItem();
    const costCenter = new CostCenter();

    costCenter.id = '1';
    costCenter.name = costCenterName;

    costItem.costCenter = costCenter;
    component.itemRow.costItems.push(costItem);
    component.costItem = costItem;

    component.assignChosenCrew(chooseCrewResult);
    expect(crewElement.value).toEqual('5');
    expect(crewSpy).toHaveBeenCalled();

    chooseCrewResult = {
      databaseId: '1',
      crewCode: undefined,
      rateTableName: '',
      rateTableColumnName: 'rtc1',
      rate: 0
    }
    
    component.assignChosenCrew(chooseCrewResult);
    expect(crewElement.value).toEqual('0');
    expect(crewSpy).toHaveBeenCalledTimes(2);

  })
});
