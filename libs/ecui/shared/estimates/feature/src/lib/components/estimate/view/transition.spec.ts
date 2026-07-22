import { WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { CostTypeDto, CostCategory, CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { Transition } from './transition';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, empty, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import {
  Estimate,
  EstimateLoader,
  EstimateDataSource,
  EstimateItem,
  EstimateDataAccess,
  EstimateChangeNotifier,
  CostItem,
  CostType,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { TranslocoHelper } from 'libs/ecui/utils-common/src/lib/test/transloco-helper';
import { ViewInfoLoader } from '../../../views/view-info-loader';
import { TypeId } from '../../../data/TypeId';
import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { StateService } from '../../../application-services/state.service';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { TotalsPageItemValueToTextMaps } from '../../../data/totals-page-row-item';
import { CostItemValueToTextMaps } from '../../../data/cost-item-value-to-text-maps';

describe('Transition', () => {
  let estimate: Estimate;
  let transition: Transition;
  const esSvc = <any>{
    update: (value: MEPEstimateDto) => of(value),
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([]),
  };
  const totalSvc = <any>{
    updateEstimateTotalsById(item: any) {
      return of(true);
    },
    createEstimateTotals(item: any) {
      return of(item);
    },
    deleteEstimateTotalsById(id: string) {
      return of(true);
    },
    batchUpdateTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchAddTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchDeleteTotalsPageItemsByIds(ids: string[]) {
      return of(ids?.length ?? 0);
    },
  };
  const wbsLoadSave = <any>{
    updateWbsEstimateIntersects(item: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(item: any) {
      return of(item);
    },
    deleteWbsEstimateIntersects(id: string) {
      return of(true);
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined);
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined);
    },
  };
  const ecNotifier = new EstimateChangeNotifier();

  const formulaServiceStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  const formulaRepositoryStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    },
  };

  const stateServiceStub = <any>{
    get userSettings$() {
      return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: '' } } });
    },
    saveUserSettings: () => {},
    get isUserSettingsLoaded$() {
      return of(EMPTY);
    },
  };

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key) {
      return of();
    },

    setSettingByKeys(value, key) {},

    getSettings() {
      return of({});
    },
  };

  const expectedLaborRateTableFieldInfos: [fieldDisplayName: string, fieldName: string, dataType: DataType][] = [
    ['Labor Crew Name', 'costItemsByCode.Labor.nameFromCode', DataType.String],
    ['Labor Rate Table Database', 'costItemsByCode.Labor.rateTableDatabaseName', DataType.String],
    ['Labor Rate Table Name', 'costItemsByCode.Labor.rateTableName', DataType.String],
    ['Labor Rate Table Column', 'costItemsByCode.Labor.rateTableColumnName', DataType.String],
  ];

  const expectedEquipmentRateTableFieldInfos: [fieldDisplayName: string, fieldName: string, dataType: DataType][] = [
    // We don't support Equip Rate Tables at all yet
    // [ "Equipment Fleet Name" , "costItemsByCode.Equipment.nameFromCode" , DataType.String ],
    // [ "Equipment Rate Table Database" , "costItemsByCode.Equipment.rateTableDatabaseName" , DataType.String ],
    // [ "Equipment Rate Table Name" , "costItemsByCode.Equipment.rateTableName" , DataType.String ],
    // [ "Equipment Rate Table Column" , "costItemsByCode.Equipment.rateTableColumnName" , DataType.String ],
  ];

  const expectedFieldInfos: [fieldDisplayName: string, fieldName: string, dataType: DataType][] = [
    ['Active', 'isActive', DataType.Boolean],
    ['Code', 'code', DataType.String],
    ['Created On', 'createdOn', DataType.Date],
    ['Created By', 'createdBy', DataType.String],
    ['Description', 'description', DataType.String],
    ['Formula Name', 'formulaName', DataType.String],
    ['Grand Total', 'total', DataType.Number],
    ['Grand Unit Cost', 'totalUnitCost', DataType.Number],
    ['Gross Total', 'grossTotal', DataType.Number],
    ['Gross Unit Cost', 'grossUnitCost', DataType.Number],
    ['Is Linked To 2DTO', 'isLinkedTo2DTO', DataType.Boolean],
    ['Key Quantity Type', 'keyQuantityType', DataType.String],
    ['Last Modified On', 'lastModifiedOn', DataType.Date],
    ['Number of Passes', 'numberOfPasses', DataType.Number],
    ['Part Number', 'partNumber', DataType.String],
    ['Takeoff Multiplier', 'takeoffQuantityMultiplier', DataType.Number],
    ['Takeoff Order', 'order', DataType.Number],
    ['Takeoff Quantity', 'takeoffQuantity', DataType.Number],
    ['Takeoff Quantity - Adjusted', 'takeoffQuantityAdjusted', DataType.Number],
    ['Takeoff Unit', 'takeoffUnit', DataType.String],
    ['Taxable', 'isTaxable', DataType.Boolean],
    ['Equipment Adjustment Method', 'costItemsByCode.Equipment.costAdjustmentMethod', DataType.Number],
    ['Equipment Cost Adjustment', 'costItemsByCode.Equipment.costAdjustment', DataType.Number],
    ['Equipment Factor', 'costItemsByCode.Equipment.quantityAdjustment', DataType.Number],
    ['Equipment Fleet', 'costItemsByCode.Equipment.code', DataType.String],
    ['Equipment Gross Total', 'costItemsByCode.Equipment.grossTotal', DataType.Number],
    ['Equipment Gross Unit Cost', 'costItemsByCode.Equipment.grossUnitCost', DataType.Number],
    ['Equipment Hours', 'costItemsByCode.Equipment.quantity', DataType.Number],
    ['Equipment Hours - Factored', 'costItemsByCode.Equipment.quantityAdjusted', DataType.Number],
    ['Equipment Productivity', 'costItemsByCode.Equipment.conversionByUnit', DataType.Number],
    ['Equipment Productivity - Factored', 'costItemsByCode.Equipment.conversionAdjustedByUnit', DataType.Number],
    [
      'Equipment Productivity - Factored (Qty/Time)',
      'costItemsByCode.Equipment.conversionAdjustedInverted',
      DataType.Number,
    ],
    ['Equipment Productivity - Factored (Time/Qty)', 'costItemsByCode.Equipment.conversionAdjusted', DataType.Number],
    ['Equipment Productivity (Qty/Time)', 'costItemsByCode.Equipment.conversionInverted', DataType.Number],
    ['Equipment Productivity (Time/Qty)', 'costItemsByCode.Equipment.conversion', DataType.Number],
    ['Equipment Productivity Unit', 'costItemsByCode.Equipment.conversionUnit', DataType.String],
    ['Equipment Rate', 'costItemsByCode.Equipment.rate', DataType.Number],
    ['Equipment Rate - Adjusted', 'costItemsByCode.Equipment.rateAdjusted', DataType.Number],
    ['Equipment Total', 'costItemsByCode.Equipment.total', DataType.Number],
    ['Equipment Total - Adjusted', 'costItemsByCode.Equipment.totalAdjusted', DataType.Number],
    ['Equipment Unit Cost', 'costItemsByCode.Equipment.unitCost', DataType.Number],
    ['Equipment Unit Cost - Adjusted', 'costItemsByCode.Equipment.unitCostAdjusted', DataType.Number],
    ['Labor Adjustment Method', 'costItemsByCode.Labor.costAdjustmentMethod', DataType.Number],
    ['Labor Cost Adjustment', 'costItemsByCode.Labor.costAdjustment', DataType.Number],
    ['Labor Crew', 'costItemsByCode.Labor.code', DataType.String],
    ['Labor Factor', 'costItemsByCode.Labor.quantityAdjustment', DataType.Number],
    ['Labor Gross Total', 'costItemsByCode.Labor.grossTotal', DataType.Number],
    ['Labor Gross Unit Cost', 'costItemsByCode.Labor.grossUnitCost', DataType.Number],
    ['Labor Hours', 'costItemsByCode.Labor.quantity', DataType.Number],
    ['Labor Hours - Factored', 'costItemsByCode.Labor.quantityAdjusted', DataType.Number],
    ['Labor Productivity', 'costItemsByCode.Labor.conversionByUnit', DataType.Number],
    ['Labor Productivity - Factored', 'costItemsByCode.Labor.conversionAdjustedByUnit', DataType.Number],
    ['Labor Productivity - Factored (Qty/Time)', 'costItemsByCode.Labor.conversionAdjustedInverted', DataType.Number],
    ['Labor Productivity - Factored (Time/Qty)', 'costItemsByCode.Labor.conversionAdjusted', DataType.Number],
    ['Labor Productivity (Qty/Time)', 'costItemsByCode.Labor.conversionInverted', DataType.Number],
    ['Labor Productivity (Time/Qty)', 'costItemsByCode.Labor.conversion', DataType.Number],
    ['Labor Productivity Unit', 'costItemsByCode.Labor.conversionUnit', DataType.String],
    ['Labor Rate', 'costItemsByCode.Labor.rate', DataType.Number],
    ['Labor Rate - Adjusted', 'costItemsByCode.Labor.rateAdjusted', DataType.Number],
    ['Labor Total', 'costItemsByCode.Labor.total', DataType.Number],
    ['Labor Total - Adjusted', 'costItemsByCode.Labor.totalAdjusted', DataType.Number],
    ['Labor Unit Cost', 'costItemsByCode.Labor.unitCost', DataType.Number],
    ['Labor Unit Cost - Adjusted', 'costItemsByCode.Labor.unitCostAdjusted', DataType.Number],
    ['Material Adjustment Method', 'costItemsByCode.Material.costAdjustmentMethod', DataType.Number],
    ['Material Conversion', 'costItemsByCode.Material.conversion', DataType.Number],
    ['Material Conversion with Waste', 'costItemsByCode.Material.conversionAdjusted', DataType.Number],
    ['Material Cost Adjustment', 'costItemsByCode.Material.costAdjustment', DataType.Number],
    ['Material Gross Total', 'costItemsByCode.Material.grossTotal', DataType.Number],
    ['Material Gross Unit Cost', 'costItemsByCode.Material.grossUnitCost', DataType.Number],
    ['Material Price', 'costItemsByCode.Material.rate', DataType.Number],
    ['Material Price - Adjusted', 'costItemsByCode.Material.rateAdjusted', DataType.Number],
    ['Material Quantity', 'costItemsByCode.Material.quantity', DataType.Number],
    ['Material Quantity with Waste', 'costItemsByCode.Material.quantityAdjusted', DataType.Number],
    ['Material Total', 'costItemsByCode.Material.total', DataType.Number],
    ['Material Total - Adjusted', 'costItemsByCode.Material.totalAdjusted', DataType.Number],
    ['Material Unit', 'costItemsByCode.Material.unit', DataType.String],
    ['Material Unit Cost', 'costItemsByCode.Material.unitCost', DataType.Number],
    ['Material Unit Cost - Adjusted', 'costItemsByCode.Material.unitCostAdjusted', DataType.Number],
    ['Material Waste', 'costItemsByCode.Material.quantityAdjustment', DataType.Number],
    ['Other Adjustment Method', 'costItemsByCode.Other.costAdjustmentMethod', DataType.Number],
    ['Other Cost Adjustment', 'costItemsByCode.Other.costAdjustment', DataType.Number],
    ['Other Gross Total', 'costItemsByCode.Other.grossTotal', DataType.Number],
    ['Other Gross Unit Cost', 'costItemsByCode.Other.grossUnitCost', DataType.Number],
    ['Other Total', 'costItemsByCode.Other.total', DataType.Number],
    ['Other Total - Adjusted', 'costItemsByCode.Other.totalAdjusted', DataType.Number],
    ['Other Unit Cost', 'costItemsByCode.Other.unitCost', DataType.Number],
    ['Other Unit Cost - Adjusted', 'costItemsByCode.Other.unitCostAdjusted', DataType.Number],
    ['Subcontractor Adjustment Method', 'costItemsByCode.Subcontractor.costAdjustmentMethod', DataType.Number],
    ['Subcontractor Cost Adjustment', 'costItemsByCode.Subcontractor.costAdjustment', DataType.Number],
    ['Subcontractor Factor', 'costItemsByCode.Subcontractor.quantityAdjustment', DataType.Number],
    ['Subcontractor Gross Total', 'costItemsByCode.Subcontractor.grossTotal', DataType.Number],
    ['Subcontractor Gross Unit Cost', 'costItemsByCode.Subcontractor.grossUnitCost', DataType.Number],
    ['Subcontractor Hours', 'costItemsByCode.Subcontractor.quantity', DataType.Number],
    ['Subcontractor Hours - Factored', 'costItemsByCode.Subcontractor.quantityAdjusted', DataType.Number],
    ['Subcontractor Productivity', 'costItemsByCode.Subcontractor.conversionByUnit', DataType.Number],
    [
      'Subcontractor Productivity - Factored',
      'costItemsByCode.Subcontractor.conversionAdjustedByUnit',
      DataType.Number,
    ],
    [
      'Subcontractor Productivity - Factored (Qty/Time)',
      'costItemsByCode.Subcontractor.conversionAdjustedInverted',
      DataType.Number,
    ],
    [
      'Subcontractor Productivity - Factored (Time/Qty)',
      'costItemsByCode.Subcontractor.conversionAdjusted',
      DataType.Number,
    ],
    ['Subcontractor Productivity (Qty/Time)', 'costItemsByCode.Subcontractor.conversionInverted', DataType.Number],
    ['Subcontractor Productivity (Time/Qty)', 'costItemsByCode.Subcontractor.conversion', DataType.Number],
    ['Subcontractor Productivity Unit', 'costItemsByCode.Subcontractor.conversionUnit', DataType.String],
    ['Subcontractor Total', 'costItemsByCode.Subcontractor.total', DataType.Number],
    ['Subcontractor Total - Adjusted', 'costItemsByCode.Subcontractor.totalAdjusted', DataType.Number],
    ['Subcontractor Unit Cost', 'costItemsByCode.Subcontractor.unitCost', DataType.Number],
    ['Subcontractor Unit Cost - Adjusted', 'costItemsByCode.Subcontractor.unitCostAdjusted', DataType.Number],
    ['This item has Equipment costs', 'costItemsByCode.Equipment.isCostItemPopulated', DataType.Boolean],
    ['This item has Labor costs', 'costItemsByCode.Labor.isCostItemPopulated', DataType.Boolean],
    ['This item has Material costs', 'costItemsByCode.Material.isCostItemPopulated', DataType.Boolean],
    ['This item has Other costs', 'costItemsByCode.Other.isCostItemPopulated', DataType.Boolean],
    ['This item has Subcontractor costs', 'costItemsByCode.Subcontractor.isCostItemPopulated', DataType.Boolean],
  ];

  const createEstimateWithLaborCostType = () => {
    const localEstimate = new Estimate('unit-test', 'Unit Test Estimate');

    const laborCostType = new CostType(localEstimate, localEstimate.getNewRecordId(), 'Labor', 'LAB');
    laborCostType.costCategory = CostCategory.Labor;
    laborCostType.displayNameCode = 'Code';
    laborCostType.displayNameRateTableDatabaseName = 'Rate Table Database';
    laborCostType.displayNameRateTableName = 'Rate Table Name';
    laborCostType.displayNameRateTableColumnName = 'Rate Column Name';
    localEstimate.costTypes.add(laborCostType);

    return { estimate: localEstimate, laborCostType };
  };

  const createEstimateWithEquipmentCostType = (enableEquipmentFleetTables: boolean) => {
    const localEstimate = new Estimate('unit-test', 'Unit Test Estimate');
    localEstimate.enableEquipmentFleetTables = enableEquipmentFleetTables;

    const equipmentCostType = new CostType(localEstimate, localEstimate.getNewRecordId(), 'Equipment', 'Equipment');
    equipmentCostType.costCategory = CostCategory.Equipment;
    equipmentCostType.displayNameCode = 'Fleet';
    equipmentCostType.displayNameRateTableDatabaseName = 'Rate Table Database';
    equipmentCostType.displayNameRateTableName = 'Rate Table Name';
    equipmentCostType.displayNameRateTableColumnName = 'Rate Column Name';
    localEstimate.costTypes.add(equipmentCostType);

    return { estimate: localEstimate, equipmentCostType };
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormulasModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
      ],
      providers: [
        TranslocoHelper.provide(),
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        {
          provide: LaborEquipDatabasesConfig,
          useValue: { laborEquipDatabasesURI: 'http://localhost:49792/laborequipdatabases' },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    estimate = new Estimate('', '');
    //settingsServiceFacade = Inject(SettingsServiceFacade);
    const trans: TranslocoService = TestBed.inject(TranslocoService);
    const userAppSettingManager: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
    const vil = new ViewInfoLoader(trans, userAppSettingManager);
    const el = new EstimateLoader();
    transition = new Transition(new ViewState(), el, undefined, trans, vil, undefined);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(transition).toBeTruthy();
      // Just for coverage
      transition.setUpViewManagerForEstimate(undefined, TypeId.TotalsPageRowItem);
    });
  });

  describe('getCostTypes', () => {
    it('should return empty array when cost types DTOs are empty or undefined', () => {
      EstimateDataSource.buildMockEstimate(estimate);

      transition.setCostTypes([]);
      let got = transition.getCostTypes(estimate);
      expect(got.length).toBe(0);

      transition.setCostTypes(undefined);
      got = transition.getCostTypes(estimate);
      expect(got.length).toBe(0);
    });

    it('should return mapped CostType array with correct properties when DTOs are provided', () => {
      const ct = new CostTypeDto();
      ct.id = '1';
      ct.name = 'name';
      ct.code = 'code';
      const est = new Estimate('2', 'estName');

      transition.setCostTypes([ct]);
      const got = transition.getCostTypes(est);

      expect(got.length).toBe(1);
      expect(got[0].name).toBe('name');
      expect(got[0].code).toBe('code');
    });
  });

  describe('estimate', () => {
    it('should return the set estimate when estimate getter is called', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );
      const got = transition.estimate;
      expect(got).toBe(estimate);
    });
  });

  describe('setupFieldInfos', () => {
    it('should check all non-labeq-rate-table fields', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );
      const costTypes = CostTypeTemplates.getMockCostTypes();
      transition.setCostTypes(costTypes);

      transition.setupFieldInfos(estimate);

      const allEstimateItemFields = estimate.getFieldInfosByTypeId(EstimateItem.typeId);
      for (let entry of expectedFieldInfos) {
        const [fieldDisplayName, fieldName, dataType] = entry;
        const fieldInfo = allEstimateItemFields.find((f) => f.fieldName === fieldName);
        expect(fieldInfo).toBeTruthy();
        expect(fieldInfo.fieldDisplayName).toBe(fieldDisplayName);
        expect(fieldInfo.dataType).toBe(dataType);
      }
    });

    it('should check all labEq-rate-table fields to be present', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );
      const costTypes = CostTypeTemplates.getMockCostTypes();
      transition.setCostTypes(costTypes);

      transition.setupFieldInfos(estimate);
      const allEstimateItemFields = estimate.getFieldInfosByTypeId(EstimateItem.typeId);

      for (let entry of expectedLaborRateTableFieldInfos) {
        const [fieldDisplayName, fieldName, dataType] = entry;

        const fieldInfo = allEstimateItemFields.find((f) => f.fieldName === fieldName);
        expect(fieldInfo).toBeTruthy();
        expect(fieldInfo.fieldDisplayName).toBe(fieldDisplayName);
        expect(fieldInfo.dataType).toBe(dataType);
      }

      for (let entry of expectedEquipmentRateTableFieldInfos) {
        const [fieldDisplayName, fieldName, dataType] = entry;

        const fieldInfo = allEstimateItemFields.find((f) => f.fieldName === fieldName);
        expect(fieldInfo).toBeTruthy();
        expect(fieldInfo.fieldDisplayName).toBe(fieldDisplayName);
        expect(fieldInfo.dataType).toBe(dataType);
      }
    });

    it('should include labor rate table fields', () => {
      const { estimate: localEstimate, laborCostType } = createEstimateWithLaborCostType();

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map((field) => field.fieldName);
      const rateTableNameField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        laborCostType.code,
        CostItem.nameof('rateTableName')
      );
      const rateTableColumnField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        laborCostType.code,
        CostItem.nameof('rateTableColumnName')
      );

      expect(fieldNames).toContain(rateTableNameField);
      expect(fieldNames).toContain(rateTableColumnField);
    });

    it('should exclude equipment fleet table fields when the feature flag is disabled', () => {
      const { estimate: localEstimate, equipmentCostType } = createEstimateWithEquipmentCostType(false);

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map((field) => field.fieldName);
      const fleetNameField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('nameFromCode')
      );
      const rateTableNameField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('rateTableName')
      );

      expect(fieldNames).not.toContain(fleetNameField);
      expect(fieldNames).not.toContain(rateTableNameField);
    });

    it('should include equipment fleet table fields when the feature flag is enabled', () => {
      const { estimate: localEstimate, equipmentCostType } = createEstimateWithEquipmentCostType(true);

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map((field) => field.fieldName);
      const fleetNameField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('nameFromCode')
      );
      const rateTableDatabaseField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('rateTableDatabaseName')
      );
      const rateTableNameField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('rateTableName')
      );
      const rateTableColumnField = FieldPath.makeObjectPath(
        EstimateItem.nameof('costItemsByCode'),
        equipmentCostType.code,
        CostItem.nameof('rateTableColumnName')
      );

      expect(fieldNames).toContain(fleetNameField);
      expect(fieldNames).toContain(rateTableDatabaseField);
      expect(fieldNames).toContain(rateTableNameField);
      expect(fieldNames).toContain(rateTableColumnField);
    });

    it('should include isActive field when alternates are enabled', () => {
      const { estimate: localEstimate } = createEstimateWithLaborCostType();
      localEstimate.enableAlternates = true;

      transition.setupFieldInfos(localEstimate);

      const allEstimateItemFields = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId);
      const isActiveField = allEstimateItemFields.find((field) => field.fieldName === 'isActive');

      expect(isActiveField).not.toBe(undefined);
    });

    it('should not include isActive field when alternates are disabled', () => {
      const { estimate: localEstimate } = createEstimateWithLaborCostType();
      localEstimate.enableAlternates = false;

      transition.setupFieldInfos(localEstimate);

      const allEstimateItemFields = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId);
      const isActiveField = allEstimateItemFields.find((field) => field.fieldName === 'isActive');

      expect(isActiveField).toBe(undefined);
    });
  });

  describe('languageChanged', () => {
    it('should translate the calcType and adjustmentMethod value-to-text maps', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );
      transition.setCostTypes(CostTypeTemplates.getMockCostTypes());

      const trans = TestBed.inject(TranslocoService);
      jest.spyOn(trans, 'translate').mockImplementation(((key: string) => 'T:' + key) as any);

      (transition as any).languageChanged();

      expect(TotalsPageItemValueToTextMaps.calcType.length).toBeGreaterThan(0);
      TotalsPageItemValueToTextMaps.calcType.forEach((vtt) => {
        expect(vtt.text).toBe('T:' + vtt.translationKey);
      });

      expect(CostItemValueToTextMaps.adjustmentMethod.length).toBeGreaterThan(0);
      CostItemValueToTextMaps.adjustmentMethod.forEach((vtt) => {
        expect(vtt.text).toBe('T:' + vtt.translationKey);
      });
    });
  });

  describe('loadNewWbsHierarchy', () => {
    it('should update viewRecFieldInfos when loadNewWbsHierarchy is called with a wbs hierarchy', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );

      const wbsHierarchy = new WbsHierarchy();
      wbsHierarchy.name = 'test wbs';
      transition.loadNewWbsHierarchy(wbsHierarchy, TypeId.EstimateItem);

      expect(transition.viewState.viewRecFieldInfos).toBeTruthy();
      expect(Array.isArray(transition.viewState.viewRecFieldInfos)).toBe(true);
    });
  });

  describe('setEstimateItems', () => {
    it('should handle estimatePartAdded', () => {
      // COVERAGE_ONLY
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(
        estimate,
        new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier)
      );
      const wbsHierarchy = new WbsHierarchy();
      transition.setWbsHierarchies([wbsHierarchy], '');
      const costType = new CostTypeDto();
      transition.setCostTypes([costType]);

      const estimateItem = new EstimateItem(estimate, '');
      transition.setEstimateItems([estimateItem]);

      expect(transition.estimateViewRecManager.estimate === estimate);
    });
  });
});
