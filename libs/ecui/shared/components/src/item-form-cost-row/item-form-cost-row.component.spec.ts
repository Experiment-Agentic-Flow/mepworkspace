import { EventEmitter, SimpleChange, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ItemFormCostRowColumns, ItemFormCostRowComponent } from './item-form-cost-row.component';

import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';

import {
  Cost as CostItem,
  CostLibraryItemService,
  MockCostLibraryItemService,
  Item,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AdjustmentMethod, CostCategory, CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { Observable, of, throwError } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import {
  Estimate,
  EstimateItem,
  EstimateDataSource,
  CostItem as EstimateCostItem,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { ItemRow, ItemRowCollections, ItemUpdate } from '@hcworkspace/ecui/shared/cost-library/feature';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { FieldPath, FieldUtils, FormatParse, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';
import { SnackbarService, TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { DataEntryLogic } from '../data-entry/data-entry-logic';
import { DataEntryInfo } from '../data-entry/data-entry-info';
import { UnitBase, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import {
  LaborEquipDatabasesConfig,
  LabEqCrewDto,
  LabEqType,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ChooseCrewComponent } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { ChooseCrewResult } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { Item as CLItem, Cost as CLCostItem } from '@hcworkspace/ecui/shared/cost-library/data-access';

describe(ItemFormCostRowComponent.name, () => {
  let component: ItemFormCostRowComponent;
  let fixture: ComponentFixture<ItemFormCostRowComponent>;
  const testRate = 40;
  const testProd = 2;
  const testUnitCost = 80;
  const costCenterName = 'Central';
  const mockService = new MockCostLibraryItemService();
  const crewUpdated$ = undefined;
  let equipmentFleetTablesFlag = signal(false);

  beforeEach(async () => {
    equipmentFleetTablesFlag = signal(false);

    const createComponentStub = <any>{};
    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      },
    };
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(mockLocalStorage.getItem);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(mockLocalStorage.setItem);

    await TestBed.configureTestingModule({
      declarations: [ItemFormCostRowComponent],
      imports: [
        ChooseCrewComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
        FormsModule,
        UiCommonModule,
        HttpClientTestingModule,
      ],
      providers: [
        { provide: Store },
        { provide: ItemFormCostRowComponent, useFactory: () => createComponentStub },
        {
          provide: FeatureFlagsApi,
          useValue: { getFlagStatus: jest.fn().mockImplementation(() => equipmentFleetTablesFlag) },
        },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://service/costlibraries' } },
        {
          provide: LaborEquipDatabasesConfig,
          useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
        },
        provideZoneChangeDetection(),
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
    item.wbsItemsByCode = {};

    // wireup the costitem
    //const costType = new CostType();
    const costType = CostTypeTemplates.getMockCostTypes()[1];
    costType.displayNameUnit = 'cm';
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
      units: [new UnitWithCode('1', new UnitBase('unit', 'type', 'unit type', 1, 1))],
    } as ItemRowCollections;
    component.itemRow = new ItemRow(item, collections, []);

    component.initFromInputs();
    component.initFromUpdated();
    component.crewUpdated$ = of({ id: 'item:1:cost:labor_Central:selectCrew', result: undefined });

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      item: new SimpleChange(undefined, item, true),
      costItem: new SimpleChange(undefined, costItem, true),
      crewUpdated$: new SimpleChange(undefined, crewUpdated$, true),
    });

    const elem = document.createElement('div');
    elem.className = 'show';
    jest.spyOn(document, 'getElementById').mockReturnValue(elem);
  });
  describe('component creation', () => {
    it('should create', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
      expect(component.dataEntryLogics.length).toBeGreaterThan(0);
    });

    it('should display required UI items', () => {
      fixture.detectChanges();
      const helper = new TestHelper(fixture.debugElement);
      // Must have elements for data entry logic
      component.dataEntryLogics.forEach((logic) => {
        const elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
    });

    it('should have element with earlier loaded value', () => {
      const helper = new TestHelper(fixture.debugElement);
      const id = component.generateElementId(FieldPath.nameof<CostItem>('rate'));
      const input = helper.getById<HTMLInputElement>(id);
      expect(input).toBeDefined();

      fixture.detectChanges();

      if (input) {
        const text = input.attributes['ng-reflect-model'].value;
        expect(text).toBeDefined();

        const rate = FormatParse.parseIntegerFromFormat(text, 'V12');

        expect(rate).toBe(testRate);
      }
    });
  });

  describe('initFromInputs', () => {
    it('should exclude cost center from label when costCenter is undefined', () => {
      component.costItem.costCenter = undefined;
      component.costItem.unit = undefined;
      component.initFromInputs();
      const foundCC = component.label.indexOf(costCenterName) >= 0;
      expect(foundCC).toBeFalsy();
      expect(component.label).toContain(component.costType.name);

      component.costItem = undefined;
      component.initFromInputs();
    });

    it('should handle Material, which will add takeoff unit, and jcc', () => {
      const costItem = new CostItem();
      const jobCostCategoryWbsItems: WbsItem[] = [];
      const item = new Item();
      item.id = '1';
      item.costs = {};
      item.wbsItemsByCode = {};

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
        units: [UnitWithCode.createBasic('1', 'cm', 'cm', '')],
      } as ItemRowCollections;
      component.itemRow = new ItemRow(item, collections, []);

      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');

      component.initFromInputs();

      const logicUnit = component.dataEntryLogics.find(
        (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('unitCost')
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
      item.wbsItemsByCode = {};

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
        units: [UnitWithCode.createBasic('1', 'cm', 'cm', '')],
      } as ItemRowCollections;
      component.itemRow = new ItemRow(item, collections, []);

      const snackbarService = TestBed.inject(SnackbarService);
      const spy = jest.spyOn(snackbarService, 'show');

      component.initFromInputs();

      const logicUnit = component.dataEntryLogics.find(
        (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('unitCost')
      );
      expect(logicUnit).toBeTruthy();
      expect(logicUnit.showPlaceHolders).toBe(false);
      expect(spy).not.toHaveBeenCalled();

      // check that the costcentername is
      const foundName = component.label.indexOf(costType.name) >= 0;
      expect(foundName).toBeTruthy();
    });

    it('should handle null conversionFlags when calling initFromInputs', () => {
      component.costItem.costType.conversionFlags = null;
      fixture.detectChanges();
      component.initFromInputs();

      expect(component.prodUnits.length).toBeGreaterThan(0);
    });
  });

  describe('languageChanged', () => {
    it('should handle estimate cost item', () => {
      const estimate = new Estimate('', '');

      EstimateDataSource.buildMockEstimate(estimate);

      const item = estimate.estimateItems.getAll()[0];
      const costItem = item.costItemsByCode[Object.keys(item.costItemsByCode)[0]];
      component.item = item;
      component.costItem = costItem as any as CostItem;
      component.costItem.unit = '1';

      //console.log('est cost item : ' + JSON.stringify(component.costItem.toDto()));

      const collections: ItemRowCollections = {
        labEqDbs: [],
        wbsTypes: [],
        costCenters: [],
        systemCostTypes: [component.costItem.costType],
        keyQuantityTypes: [],
        formulas: [],
        units: [new UnitWithCode('1', new UnitBase('unit', 'type', 'unit type', 1, 1))],
      } as ItemRowCollections;
      component.itemRow = new ItemRow(item, collections, []);

      component.initFromInputs();
      component.languageChanged();

      component.costItem.costType.conversionFlags = 1;
      component.initFromInputs();
      const oldValue = component.costItem.unitCost;
      const logicUC = component.dataEntryLogics.find((del) => del.dataEntryInfo.fieldName === 'unitCost');
      const idUC = component.generateElementId(FieldPath.nameof<CostItem>('unitCost'));
      logicUC.textInputLogic.setValueDirect(oldValue * 3);
      logicUC.onEditCompleted(idUC, true);
      expect(component.costItem.unitCost).toBe(oldValue * 3);
    });
  });

  describe('ngOnChanges', () => {
    it('should update dataEntryLogics when updated$ emits a matching costItem', () => {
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
      expect(component.dataEntryLogics.length).toBeGreaterThan(0);

      updatedItem.fieldName = 'conversion';
      component.updated$ = of(updatedItem);
      component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });
      expect(updatedItem.item).toBe(component.costItem);

      costItem.costType = new CostType();
      costItem.costType.costCategory = 'labor';
      updatedItem.fieldName = 'conversionAdjusted';
      component.updated$ = of(updatedItem);
      component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });

      const ci = new CostItem();
      component.costItem = ci;
      fixture.detectChanges();
      component.ngOnChanges({ updated$: new SimpleChange(undefined, undefined, true) });
      expect(updatedItem.item).not.toBe(component.costItem);
    });
  });

  describe('initFromUpdated', () => {
    it('init From Updated', () => {
      // COVERAGE_ONLY
      component.updated$ = new Observable();
      component.initFromUpdated();

      component.updated$ = throwError('error');
      component.initFromUpdated();

      component.updated$ = undefined;
      component.itemRow = new ItemRow(new Item(), undefined, undefined);
      component.itemRow.costItemUpdated$ = undefined;
      component.initFromUpdated();
      expect(component.updated$).toBeUndefined();
    });
  });

  describe('generateElementId', () => {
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
  });

  describe('getProdUnitId', () => {
    it('should return inverted prod unit id when conversionByUnitIsInverted is true and regular id when false', () => {
      component.itemRow.errorIds = [];
      component.dataEntryLogics[0].textInputLogic = new TextInputLogic();
      component.dataEntryLogics[0].textInputLogic.errorCode = 'fieldMustBeNumeric';

      component.clearFieldErrors([component.dataEntryLogics[0].dataEntryInfo.fieldName]);
      expect(component.dataEntryLogics[0].textInputLogic.errorCode).toBeFalsy();

      component.fieldChanged = undefined;
      component.itemServiceUpdateSuccess('', 1, new TrackableChangeUpdate('', '', '', ''), null);

      const costItem = new CostItem();
      costItem.conversionByUnitIsInverted = true;
      expect(component.getProdUnitId(costItem)).toEqual(component.prodUnits[1].id);

      costItem.conversionByUnitIsInverted = false;
      expect(component.getProdUnitId(costItem)).toEqual(component.prodUnits[0].id);
    });
  });

  describe('general', () => {
    it('Should not setup prod units and job cost category if the data entry logic is undefined', () => {
      component.setUpProdUnits(undefined);
      component.setupJobCostCategory(undefined);
      expect(component.prodUnits.length).toBe(2);
      expect(component.prodUnits[0].id).toBeTruthy();
      expect(component.prodUnits[1].id).toBeTruthy();

      const data = new DataEntryLogic(
        '1',
        'new',
        new DataEntryInfo(DataEntryMode.ComboBox, '', DataType.String, ''),
        undefined
      );
      component.setupJobCostCategory(data);
      expect(data.comboBoxSelectedId).toBeUndefined();
      expect(data.comboBoxSource).toBe(component.jobCostCategoryWbsItems);

      component.costItem.jobCostCategory = undefined;
      component.setupJobCostCategory(data);
      expect(data.comboBoxSelectedId).toEqual('');
      expect(data.comboBoxSource).toBe(component.jobCostCategoryWbsItems);
    });
  });

  describe('assignChosenCrew', () => {
    it('should assign Chosen Crew and rate on ok', () => {
      let chooseCrewResult: ChooseCrewResult = {
        databaseId: '1',
        crewCode: 'crew',
        rateTableName: 'rt1',
        rateTableColumnName: 'rtc1',
        rate: 5,
      };
      component.crewUpdated$ = of({ id: 'item:1:cost:labor_Central:selectCrew', result: chooseCrewResult });
      let crewData = new DataEntryInfo(
        DataEntryMode.TextInput,
        'crew',
        1,
        'Crew',
        '123px',
        '',
        '',
        undefined,
        undefined,
        true
      );
      let rateData = new DataEntryInfo(
        DataEntryMode.TextInput,
        'rate',
        1,
        'rate',
        '123px',
        '',
        '',
        undefined,
        undefined,
        true
      );

      component.dataEntryLogics.push(new DataEntryLogic('1', 'new', crewData, () => {}));
      component.dataEntryLogics.push(new DataEntryLogic('1', '3', rateData, () => {}));

      let crewDataEntryLogic = component.dataEntryLogics.find(
        (logic) => logic.dataEntryInfo.fieldDisplayName === 'Crew'
      );
      let rateDataEntryLogic = component.dataEntryLogics.find((logic) => logic.dataEntryInfo.fieldName === 'rate');

      let costItem = new CostItem();
      const costCenter = new CostCenter();

      costCenter.id = '1';
      costCenter.name = costCenterName;

      costItem.costCenter = costCenter;
      component.itemRow.costItems.push(costItem);
      component.costItem = costItem;

      component.assignChosenCrew();
      expect(crewDataEntryLogic.textInputLogic.value).toEqual('crew');
      expect(rateDataEntryLogic.textInputLogic.value).toEqual('5.00');

      chooseCrewResult = {
        databaseId: '1',
        crewCode: undefined,
        rateTableName: '',
        rateTableColumnName: 'rtc1',
        rate: 0,
      };
      component.crewUpdated$ = of({ id: 'item:1:cost:labor_Central:selectCrew', result: chooseCrewResult });
      component.assignChosenCrew();
      expect(crewDataEntryLogic.textInputLogic.value).toEqual('');
      expect(rateDataEntryLogic.textInputLogic.value).toEqual('');
    });
  });

  describe('setUpAdjustmentMethods', () => {
    it('should set up adjustment methods', () => {
      // Since CostItemValueToTextMaps.adjustmentMethod is a static readonly property,
      // we can't easily mock it. Instead, we'll test with the actual values.
      const adjustmentMethodData = new DataEntryInfo(
        DataEntryMode.ComboBox,
        'costAdjustmentMethod',
        DataType.String,
        'Adjustment Method',
        '123px',
        '',
        '',
        undefined,
        undefined,
        false
      );
      const logic = new DataEntryLogic('1', 'new', adjustmentMethodData, () => {});

      const estimateCostItem = new EstimateCostItem('test-estimate-id', 'test-cost-item-id');
      estimateCostItem.costAdjustmentMethod = AdjustmentMethod.MarkupPercent;
      component.costItem = estimateCostItem as any;

      component.setUpAdjustmentMethods(logic);

      // Verify that comboBoxSource is populated with all adjustment methods
      expect(logic.comboBoxSource.length).toBe(6); // Should match CostItemValueToTextMaps.adjustmentMethod length

      // Verify first few options from the actual CostItemValueToTextMaps.adjustmentMethod array
      expect(logic.comboBoxSource[0].id).toBe(AdjustmentMethod.Multiply.toString());
      expect((logic.comboBoxSource[0] as any).name).toBe('adjustmentMethod.multiply');
      expect(logic.comboBoxSource[1].id).toBe(AdjustmentMethod.MarkupPercent.toString());
      expect((logic.comboBoxSource[1] as any).name).toBe('adjustmentMethod.markupPercent');
      expect(logic.comboBoxSource[2].id).toBe(AdjustmentMethod.MarkupAmount.toString());
      expect((logic.comboBoxSource[2] as any).name).toBe('adjustmentMethod.markupAmount');
      expect(logic.comboBoxSource[3].id).toBe(AdjustmentMethod.DiscountPercent.toString());
      expect((logic.comboBoxSource[3] as any).name).toBe('adjustmentMethod.discountPercent');
      expect(logic.comboBoxSource[4].id).toBe(AdjustmentMethod.DiscountAmount.toString());
      expect((logic.comboBoxSource[4] as any).name).toBe('adjustmentMethod.discountAmount');
      expect(logic.comboBoxSource[5].id).toBe(AdjustmentMethod.MarginPercent.toString());
      expect((logic.comboBoxSource[5] as any).name).toBe('adjustmentMethod.marginPercent');

      // Selected option should match the cost item's adjustment method
      expect(logic.comboBoxSelectedId).toBe(AdjustmentMethod.MarkupPercent.toString());
    });

    it('should not set up adjustment methods when dataEntryMode is not ComboBox', () => {
      const adjustmentMethodData = new DataEntryInfo(
        DataEntryMode.TextInput,
        'costAdjustmentMethod',
        DataType.String,
        'Adjustment Method',
        '123px',
        '',
        '',
        undefined,
        undefined,
        false
      );
      const logic = new DataEntryLogic('1', 'new', adjustmentMethodData, () => {});

      component.setUpAdjustmentMethods(logic);

      expect(logic.comboBoxSource).toBeUndefined();
      expect(logic.comboBoxSelectedId).toBeUndefined();
    });
  });

  describe('setUpLabEqRateTableAutoCompletes', () => {
    it('should skip LabEq wiring for non-labor cost types', () => {
      const nonLaborCostItem = new CostItem();
      nonLaborCostItem.costType = CostTypeTemplates.getMockCostTypes()[2];
      component.costItem = nonLaborCostItem;

      const databaseLogic = {
        dataEntryInfo: { fieldName: EstimateCostItem.nameof('rateTableDatabaseName') },
        setUpLabEqDatabases: jest.fn(),
      } as unknown as DataEntryLogic;

      component.setUpLabEqRateTableAutoCompletes(databaseLogic);

      expect(databaseLogic.setUpLabEqDatabases).not.toHaveBeenCalled();
    });

    it('should configure LabEq autocompletes for labor cost items', () => {
      const laborCostItem = new EstimateCostItem('est-id', 'cost-id');
      (laborCostItem as any).costType = CostTypeTemplates.getMockCostTypes()[1];
      laborCostItem.costType.costCategory = CostCategory.Labor;
      laborCostItem.rateTableDatabaseId = 'db-labor';
      laborCostItem.rateTableName = 'Labor Table';
      component.costItem = laborCostItem as unknown as CostItem;

      const laborDatabase = { id: 'db-labor', name: 'Labor DB', type: LabEqType.Labor };
      const equipmentDatabase = { id: 'db-equipment', name: 'Equipment DB', type: LabEqType.Equipment };
      const laborCrew = { id: 'crew-1', databaseId: 'db-labor', code: 'CR1', name: 'Crew 1' };
      const otherCrew = { id: 'crew-2', databaseId: 'db-equipment', code: 'CR2', name: 'Crew 2' };
      const laborRateTable = {
        id: 'rt-labor',
        databaseId: 'db-labor',
        name: 'Labor Table',
        baseRateColumns: [{ name: 'Column A' }],
      };
      const otherRateTable = {
        id: 'rt-other',
        databaseId: 'db-equipment',
        name: 'Other Table',
        baseRateColumns: [{ name: 'Column X' }],
      };

      const collections = component.itemRow.collections as any;
      collections.labEqDbs = [laborDatabase, equipmentDatabase];
      collections.labEqCrews = [laborCrew, otherCrew];
      collections.labEqLaborRateTables = [laborRateTable, otherRateTable];

      const setUpLabEqDatabasesSpy = jest.fn();
      const setUpCrewsSpy = jest.fn();
      const setUpLabEqRateTablesSpy = jest.fn();
      const setUpLabEqRateTableColumnsSpy = jest.fn();

      const databaseLogic = {
        dataEntryInfo: { fieldName: EstimateCostItem.nameof('rateTableDatabaseName') },
        setUpLabEqDatabases: setUpLabEqDatabasesSpy,
      } as unknown as DataEntryLogic;
      const codeLogic = {
        dataEntryInfo: { fieldName: EstimateCostItem.nameof('code') },
        setUpCrews: setUpCrewsSpy,
      } as unknown as DataEntryLogic;
      const rateTableNameLogic = {
        dataEntryInfo: { fieldName: EstimateCostItem.nameof('rateTableName') },
        setUpLabEqRateTables: setUpLabEqRateTablesSpy,
      } as unknown as DataEntryLogic;
      const rateTableColumnLogic = {
        dataEntryInfo: { fieldName: EstimateCostItem.nameof('rateTableColumnName') },
        setUpLabEqRateTableColumns: setUpLabEqRateTableColumnsSpy,
      } as unknown as DataEntryLogic;

      component.dataEntryLogics = [databaseLogic, codeLogic, rateTableNameLogic, rateTableColumnLogic];

      component.setUpLabEqRateTableAutoCompletes();

      expect(setUpLabEqDatabasesSpy).toHaveBeenCalledWith([laborDatabase]);

      const crewArgs = setUpCrewsSpy.mock.calls[setUpCrewsSpy.mock.calls.length - 1][0];
      expect(crewArgs.length).toBe(2);
      expect(crewArgs[0] instanceof LabEqCrewDto).toBe(true);
      expect(crewArgs[1]).toEqual(expect.objectContaining({ id: 'crew-1' }));

      expect(setUpLabEqRateTablesSpy).toHaveBeenCalledWith([laborRateTable]);
      expect(setUpLabEqRateTableColumnsSpy).toHaveBeenCalledWith(laborRateTable.baseRateColumns);
    });
  });

  describe('getColumnInfosForCostType', () => {
    it('Should get Fleet Column For Equipment CostType', () => {
      const costType = CostTypeTemplates.getMockCostTypes()[2];
      expect(costType.displayNameCode).toBe('Fleet');

      const itemRow = new ItemRow(new CLItem(), undefined, undefined);

      const transloco = TestBed.inject(TranslocoService);
      const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(transloco, costType, itemRow);

      const colInfo = colInfos.find((col) => col.fieldName === FieldPath.nameof<CLCostItem>('code'));
      expect(colInfo).toBeTruthy();
    });

    it('should keep select crew button for cost library labor', () => {
      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
      const transloco = TestBed.inject(TranslocoService);
      const laborCostType = CostTypeTemplates.getMockCostTypes()[0];
      laborCostType.costCategory = CostCategory.Labor;
      const costLibraryItemRow = { item: new CLItem() } as unknown as ItemRow;

      const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(transloco, laborCostType, costLibraryItemRow);

      expect(colInfos.find((ci) => ci.fieldName === ItemFormCostRowComponent.selectCrewButtonFieldName)).toBeDefined();

      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    });

    it('should include labor rate table columns for estimate labor cost types', () => {
      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
      const transloco = TestBed.inject(TranslocoService);
      const laborCostType = CostTypeTemplates.getMockCostTypes()[0];
      laborCostType.costCategory = CostCategory.Labor;
      const estimateItemRow = { item: new EstimateItem('est', 'item') } as unknown as ItemRow;

      const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(transloco, laborCostType, estimateItemRow);

      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableDatabaseName'))).toBeDefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableName'))).toBeDefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableColumnName'))).toBeDefined();

      const codeColumn = colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('code'));
      expect(codeColumn?.dataEntryMode).toBe(DataEntryMode.AutoComplete);

      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    });

    it('should hide equipment fleet table columns when the feature flag is disabled', () => {
      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
      const transloco = TestBed.inject(TranslocoService);
      const equipmentCostType = CostTypeTemplates.getMockCostTypes()[2];
      equipmentCostType.costCategory = CostCategory.Equipment;
      equipmentCostType.displayNameRateTableDatabaseName = 'Rate Table Database';
      equipmentCostType.displayNameRateTableName = 'Rate Table Name';
      equipmentCostType.displayNameRateTableColumnName = 'Rate Column Name';
      const estimateItemRow = { item: new EstimateItem('est', 'item') } as unknown as ItemRow;

      const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(
        transloco,
        equipmentCostType,
        estimateItemRow,
        false
      );

      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableDatabaseName'))).toBeUndefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableName'))).toBeUndefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableColumnName'))).toBeUndefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('code'))?.dataEntryMode).toBe(
        DataEntryMode.TextInput
      );

      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    });

    it('should include equipment fleet table columns when the feature flag is enabled', () => {
      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
      const transloco = TestBed.inject(TranslocoService);
      const equipmentCostType = CostTypeTemplates.getMockCostTypes()[2];
      equipmentCostType.costCategory = CostCategory.Equipment;
      equipmentCostType.displayNameRateTableDatabaseName = 'Rate Table Database';
      equipmentCostType.displayNameRateTableName = 'Rate Table Name';
      equipmentCostType.displayNameRateTableColumnName = 'Rate Column Name';
      const estimateItemRow = { item: new EstimateItem('est', 'item') } as unknown as ItemRow;

      const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(
        transloco,
        equipmentCostType,
        estimateItemRow,
        true
      );

      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableDatabaseName'))).toBeDefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableName'))).toBeDefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('rateTableColumnName'))).toBeDefined();
      expect(colInfos.find((ci) => ci.fieldName === EstimateCostItem.nameof('code'))?.dataEntryMode).toBe(
        DataEntryMode.AutoComplete
      );

      ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    });
  });

  describe('valueChanged', () => {
    it('should recalculate', () => {
      const helper = new TestHelper(fixture.debugElement);
      const idRate = component.generateElementId(FieldPath.nameof<CostItem>('rate'));
      const inputRate = helper.getById<HTMLInputElement>(idRate);
      expect(inputRate).toBeDefined();

      const idUnitCost = component.generateElementId(FieldPath.nameof<CostItem>('unitCost'));
      const logicuc = component.dataEntryLogics.find(
        (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('unitCost')
      );
      component.costItem.unitCost = testUnitCost;
      logicuc.textInputLogic.setInitialValue(testUnitCost);

      let logicp = component.dataEntryLogics.find(
        (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('conversionByUnit')
      );

      if (logicp) {
        component.costItem.conversionByUnit = testProd;
      } else {
        logicp = component.dataEntryLogics.find(
          (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('conversion')
        );
        component.costItem.conversion = testProd;
      }

      logicp.textInputLogic.setInitialValue(testProd);

      const logicRate = component.dataEntryLogics.find(
        (del) => del.dataEntryInfo.fieldName === FieldPath.nameof<CostItem>('rate')
      );
      component.costItem.rate = testRate;
      logicRate.textInputLogic.setInitialValue(testRate);

      expect(component.costItem.rate).toBe(testRate);
      expect(component.costItem.conversion).toBe(testProd);
      expect(component.costItem.unitCost).toBe(testUnitCost);

      logicRate.textInputLogic.setValueDirect(testRate * 2);

      logicRate.onEditCompleted(idRate, true);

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

    // it('should retain labor rate table fields when feature is enabled', () => {
    //   ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    //   const transloco = TestBed.inject(TranslocoService);
    //   const laborCostType = CostTypeTemplates.getMockCostTypes()[0];
    //   laborCostType.costCategory = CostCategory.Labor;
    //   const estimateItemRow = { item: new EstimateItem('est', 'item') } as unknown as ItemRow;

    //   const colInfos = ItemFormCostRowColumns.getColumnInfosForCostType(transloco, laborCostType, estimateItemRow, true);

    //   expect(colInfos.find(ci => ci.fieldName === EstimateCostItem.nameof('rateTableDatabaseName'))).toBeDefined();
    //   expect(colInfos.find(ci => ci.fieldName === EstimateCostItem.nameof('rateTableName'))).toBeDefined();
    //   expect(colInfos.find(ci => ci.fieldName === EstimateCostItem.nameof('rateTableColumnName'))).toBeDefined();

    //   const codeColumn = colInfos.find(ci => ci.fieldName === EstimateCostItem.nameof('code'));
    //   expect(codeColumn?.dataEntryMode).toBe(DataEntryMode.AutoComplete);

    //   ItemFormCostRowColumns.mapCostTypesToColumnsCache.clear();
    // });

    it('should refresh LabEq autocompletes for LabEq field changes', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const estimateItem = estimate.estimateItems.getAll()[0];
      const estimateCostItem = estimateItem.costItemsByCode[Object.keys(estimateItem.costItemsByCode)[0]];

      component.item = estimateItem as any;
      component.costItem = estimateCostItem as any;
      component.itemRow = { item: estimateItem, costItems: [estimateCostItem], errorIds: [] } as unknown as ItemRow;

      const setupSpy = jest.spyOn(component, 'setUpLabEqRateTableAutoCompletes').mockImplementation(() => {});
      const emitSpy = jest.spyOn(component.fieldChanged, 'emit');
      jest.spyOn(FieldUtils, 'getFieldValue').mockReturnValue('old-value');
      jest.spyOn(FieldUtils, 'setFieldValue').mockImplementation(() => {});
      jest.spyOn(EstimateItem, 'recalcOnFieldChange').mockReturnValue({ toValues: {} } as TrackableChangeUpdate);

      const fieldName = EstimateCostItem.nameof('rateTableDatabaseName');
      (component as any).valueChanged('test-id', fieldName, DataType.String, 'new-value');

      expect(setupSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalled();
    });
  });
});
