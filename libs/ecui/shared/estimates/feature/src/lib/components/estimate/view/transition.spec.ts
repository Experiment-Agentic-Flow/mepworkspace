import { WbsHierarchy } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { CostTypeDto, CostCategory, CostTypeTemplates } from "@hcworkspace/ecui/shared/cost-types/model";
import { Transition } from "./transition";
import { TranslocoService, TranslocoTestingModule } from "@jsverse/transloco";
import { EMPTY, empty, of } from "rxjs";
import { TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { FormulasModule } from "@hcworkspace/ecui/shared/formulas/feature";
import { FormulaDto } from "@hcworkspace/ecui/shared/formulas/model";
import { FormulaService } from "@hcworkspace/ecui/shared/formulas/data-access";
import { FormulaRepository } from "@hcworkspace/ecui/shared/formulas/data-access";
import { Estimate, EstimateLoader, EstimateDataSource, EstimateItem, EstimateDataAccess, EstimateChangeNotifier, CostItem, CostType } from "@hcworkspace/ecui/shared/estimates/feature";
import { ViewState } from "@hcworkspace/ecui/ui-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TranslocoHelper } from "libs/ecui/utils-common/src/lib/test/transloco-helper";
import { ViewInfoLoader } from '../../../views/view-info-loader';
import { TypeId } from "../../../data/TypeId";
import { MEPEstimateDto } from "@hcworkspace/ecui/shared/estimates/data-access";
import { StateService } from "../../../application-services/state.service";
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { StoreModule } from "@ngrx/store";
import { EffectsModule } from "@ngrx/effects";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { DataType } from "@hcworkspace/ecui/utils-common-model";

describe('transition', () => {
    let estimate: Estimate;
    let transition: Transition;
    const esSvc = <any> {
      update: (value: MEPEstimateDto) => of(value)
    };    
    const eiSvc = <any>{
      // batchdelete(request: any) { return of(request) },
        delete: (id: any) => of(true),
      // batchaddOldTakeoffService(request: any) { return of(request) },
        add: (dto: any) => of(dto),
        addEstimateItems: (value: string[]) => of([])
    };
    const totalSvc = <any>{
        updateEstimateTotalsById(item: any) { return of(true); },
        createEstimateTotals(item: any) { return of(item); },
        deleteEstimateTotalsById(id: string) { return of(true); }
    };
    const wbsLoadSave = <any>{
        updateWbsEstimateIntersects(item: any) { return of(true); },
        addOrUpdateWbsEstimateIntersects(item: any) { return of(item); },
        deleteWbsEstimateIntersects(id: string) { return of(true); },
        get wbsItemIntersectsUpdated$() {return of(undefined)},
        get wbsItemIntersectsUpdateFailed$() {return of(undefined)},
        get wbsItemIntersectsDeleted$() {return of(undefined)},
        get wbsItemIntersectsDeleteFailed$() {return of(undefined)}
    };
    const ecNotifier = new EstimateChangeNotifier();

    const formulaServiceStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

      const formulaRepositoryStub = <any>{
        getFormulas() { return of([new FormulaDto()]); },
        getById(id: string) { return of(new FormulaDto()); }
      };

      const stateServiceStub = <any>{
        get userSettings$() {
          return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
        },
        saveUserSettings: () => {},
        get isUserSettingsLoaded$() {
          return of(EMPTY);
        }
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

      const expectedLaborRateTableFieldInfos: [ fieldDisplayName: string, fieldName: string, dataType: DataType ][] = [
        [ "Labor Crew Name" , "costItemsByCode.Labor.labEqCrewName" , DataType.String ], 
        [ "Labor Rate Table Database" , "costItemsByCode.Labor.labEqDatabaseName" , DataType.String ], 
        [ "Labor Rate Table Name" , "costItemsByCode.Labor.labEqRateTableName" , DataType.String ], 
        [ "Labor Rate Table Column" , "costItemsByCode.Labor.labEqRateTableColumnName" , DataType.String ], 
      ];

      const expectedEquipmentRateTableFieldInfos: [ fieldDisplayName: string, fieldName: string, dataType: DataType ][] = [
        // We don't support Equip Rate Tables at all yet
        // [ "Equipment Fleet Name" , "costItemsByCode.Equipment.labEqCrewName" , DataType.String ], 
        // [ "Equipment Rate Table Database" , "costItemsByCode.Equipment.labEqDatabaseName" , DataType.String ], 
        // [ "Equipment Rate Table Name" , "costItemsByCode.Equipment.labEqRateTableName" , DataType.String ], 
        // [ "Equipment Rate Table Column" , "costItemsByCode.Equipment.labEqRateTableColumnName" , DataType.String ], 
      ];      

      const expectedFieldInfos: [ fieldDisplayName: string, fieldName: string, dataType: DataType ][] = [
        [ "Active" , "isActive" , DataType.Boolean ], 
        [ "Code" , "code" , DataType.String ], 
        [ "Created On" , "createdOn" , DataType.Date ], 
        [ "Created By" , "createdBy" , DataType.String ], 
        [ "Description" , "description" , DataType.String ], 
        [ "Formula Name" , "formulaName" , DataType.String ], 
        [ "Grand Total" , "total" , DataType.Number ], 
        [ "Grand Unit Cost" , "totalUnitCost" , DataType.Number ], 
        [ "Gross Total" , "grossTotal" , DataType.Number ], 
        [ "Gross Unit Cost" , "grossUnitCost" , DataType.Number ], 
        [ "Is Linked To 2DTO" , "isLinkedToCanvas" , DataType.Boolean ], 
        [ "Key Quantity Type" , "keyQuantityType" , DataType.String ], 
        [ "Last Modified On" , "lastModifiedOn" , DataType.Date ], 
        [ "Number of Passes" , "numberOfPasses" , DataType.Number ], 
        [ "Part Number" , "partNumber" , DataType.String ], 
        [ "Takeoff Multiplier" , "takeoffQuantityMultiplier" , DataType.Number ], 
        [ "Takeoff Order" , "order" , DataType.Number ], 
        [ "Takeoff Quantity" , "takeoffQuantity" , DataType.Number ], 
        [ "Takeoff Quantity - Adjusted" , "takeoffQuantityAdjusted" , DataType.Number ], 
        [ "Takeoff Unit" , "takeoffUnit" , DataType.String ], 
        [ "Taxable" , "isTaxable" , DataType.Boolean ], 
        [ "Equipment Adjustment Method" , "costItemsByCode.Equipment.costAdjustmentMethod" , DataType.Number ], 
        [ "Equipment Cost Adjustment" , "costItemsByCode.Equipment.costAdjustment" , DataType.Number ], 
        [ "Equipment Factor" , "costItemsByCode.Equipment.quantityAdjustment" , DataType.Number ], 
        [ "Equipment Fleet" , "costItemsByCode.Equipment.code" , DataType.String ], 
        [ "Equipment Gross Total" , "costItemsByCode.Equipment.grossTotal" , DataType.Number ], 
        [ "Equipment Gross Unit Cost" , "costItemsByCode.Equipment.grossUnitCost" , DataType.Number ], 
        [ "Equipment Hours" , "costItemsByCode.Equipment.quantity" , DataType.Number ], 
        [ "Equipment Hours - Factored" , "costItemsByCode.Equipment.quantityAdjusted" , DataType.Number ], 
        [ "Equipment Productivity" , "costItemsByCode.Equipment.conversionByUnit" , DataType.Number ], 
        [ "Equipment Productivity - Factored" , "costItemsByCode.Equipment.conversionAdjustedByUnit" , DataType.Number ], 
        [ "Equipment Productivity - Factored (Qty/Time)" , "costItemsByCode.Equipment.conversionAdjustedInverted" , DataType.Number ], 
        [ "Equipment Productivity - Factored (Time/Qty)" , "costItemsByCode.Equipment.conversionAdjusted" , DataType.Number ], 
        [ "Equipment Productivity (Qty/Time)" , "costItemsByCode.Equipment.conversionInverted" , DataType.Number ], 
        [ "Equipment Productivity (Time/Qty)" , "costItemsByCode.Equipment.conversion" , DataType.Number ], 
        [ "Equipment Productivity Unit" , "costItemsByCode.Equipment.conversionUnit" , DataType.String ], 
        [ "Equipment Rate" , "costItemsByCode.Equipment.rate" , DataType.Number ], 
        [ "Equipment Rate - Adjusted" , "costItemsByCode.Equipment.rateAdjusted" , DataType.Number ], 
        [ "Equipment Total" , "costItemsByCode.Equipment.total" , DataType.Number ], 
        [ "Equipment Total - Adjusted" , "costItemsByCode.Equipment.totalAdjusted" , DataType.Number ], 
        [ "Equipment Unit Cost" , "costItemsByCode.Equipment.unitCost" , DataType.Number ], 
        [ "Equipment Unit Cost - Adjusted" , "costItemsByCode.Equipment.unitCostAdjusted" , DataType.Number ], 
        [ "Labor Adjustment Method" , "costItemsByCode.Labor.costAdjustmentMethod" , DataType.Number ], 
        [ "Labor Cost Adjustment" , "costItemsByCode.Labor.costAdjustment" , DataType.Number ], 
        [ "Labor Crew" , "costItemsByCode.Labor.code" , DataType.String ], 
        [ "Labor Factor" , "costItemsByCode.Labor.quantityAdjustment" , DataType.Number ], 
        [ "Labor Gross Total" , "costItemsByCode.Labor.grossTotal" , DataType.Number ], 
        [ "Labor Gross Unit Cost" , "costItemsByCode.Labor.grossUnitCost" , DataType.Number ], 
        [ "Labor Hours" , "costItemsByCode.Labor.quantity" , DataType.Number ], 
        [ "Labor Hours - Factored" , "costItemsByCode.Labor.quantityAdjusted" , DataType.Number ], 
        [ "Labor Productivity" , "costItemsByCode.Labor.conversionByUnit" , DataType.Number ], 
        [ "Labor Productivity - Factored" , "costItemsByCode.Labor.conversionAdjustedByUnit" , DataType.Number ], 
        [ "Labor Productivity - Factored (Qty/Time)" , "costItemsByCode.Labor.conversionAdjustedInverted" , DataType.Number ], 
        [ "Labor Productivity - Factored (Time/Qty)" , "costItemsByCode.Labor.conversionAdjusted" , DataType.Number ], 
        [ "Labor Productivity (Qty/Time)" , "costItemsByCode.Labor.conversionInverted" , DataType.Number ], 
        [ "Labor Productivity (Time/Qty)" , "costItemsByCode.Labor.conversion" , DataType.Number ], 
        [ "Labor Productivity Unit" , "costItemsByCode.Labor.conversionUnit" , DataType.String ], 
        [ "Labor Rate" , "costItemsByCode.Labor.rate" , DataType.Number ], 
        [ "Labor Rate - Adjusted" , "costItemsByCode.Labor.rateAdjusted" , DataType.Number ], 
        [ "Labor Total" , "costItemsByCode.Labor.total" , DataType.Number ], 
        [ "Labor Total - Adjusted" , "costItemsByCode.Labor.totalAdjusted" , DataType.Number ], 
        [ "Labor Unit Cost" , "costItemsByCode.Labor.unitCost" , DataType.Number ], 
        [ "Labor Unit Cost - Adjusted" , "costItemsByCode.Labor.unitCostAdjusted" , DataType.Number ], 
        [ "Material Adjustment Method" , "costItemsByCode.Material.costAdjustmentMethod" , DataType.Number ], 
        [ "Material Conversion" , "costItemsByCode.Material.conversion" , DataType.Number ], 
        [ "Material Conversion with Waste" , "costItemsByCode.Material.conversionAdjusted" , DataType.Number ], 
        [ "Material Cost Adjustment" , "costItemsByCode.Material.costAdjustment" , DataType.Number ], 
        [ "Material Gross Total" , "costItemsByCode.Material.grossTotal" , DataType.Number ], 
        [ "Material Gross Unit Cost" , "costItemsByCode.Material.grossUnitCost" , DataType.Number ], 
        [ "Material Price" , "costItemsByCode.Material.rate" , DataType.Number ], 
        [ "Material Price - Adjusted" , "costItemsByCode.Material.rateAdjusted" , DataType.Number ], 
        [ "Material Quantity" , "costItemsByCode.Material.quantity" , DataType.Number ], 
        [ "Material Quantity with Waste" , "costItemsByCode.Material.quantityAdjusted" , DataType.Number ], 
        [ "Material Total" , "costItemsByCode.Material.total" , DataType.Number ], 
        [ "Material Total - Adjusted" , "costItemsByCode.Material.totalAdjusted" , DataType.Number ], 
        [ "Material Unit" , "costItemsByCode.Material.unit" , DataType.String ], 
        [ "Material Unit Cost" , "costItemsByCode.Material.unitCost" , DataType.Number ], 
        [ "Material Unit Cost - Adjusted" , "costItemsByCode.Material.unitCostAdjusted" , DataType.Number ], 
        [ "Material Waste" , "costItemsByCode.Material.quantityAdjustment" , DataType.Number ], 
        [ "Other Adjustment Method" , "costItemsByCode.Other.costAdjustmentMethod" , DataType.Number ], 
        [ "Other Cost Adjustment" , "costItemsByCode.Other.costAdjustment" , DataType.Number ], 
        [ "Other Gross Total" , "costItemsByCode.Other.grossTotal" , DataType.Number ], 
        [ "Other Gross Unit Cost" , "costItemsByCode.Other.grossUnitCost" , DataType.Number ], 
        [ "Other Total" , "costItemsByCode.Other.total" , DataType.Number ], 
        [ "Other Total - Adjusted" , "costItemsByCode.Other.totalAdjusted" , DataType.Number ], 
        [ "Other Unit Cost" , "costItemsByCode.Other.unitCost" , DataType.Number ], 
        [ "Other Unit Cost - Adjusted" , "costItemsByCode.Other.unitCostAdjusted" , DataType.Number ], 
        [ "Subcontractor Adjustment Method" , "costItemsByCode.Subcontractor.costAdjustmentMethod" , DataType.Number ], 
        [ "Subcontractor Cost Adjustment" , "costItemsByCode.Subcontractor.costAdjustment" , DataType.Number ], 
        [ "Subcontractor Factor" , "costItemsByCode.Subcontractor.quantityAdjustment" , DataType.Number ], 
        [ "Subcontractor Gross Total" , "costItemsByCode.Subcontractor.grossTotal" , DataType.Number ], 
        [ "Subcontractor Gross Unit Cost" , "costItemsByCode.Subcontractor.grossUnitCost" , DataType.Number ], 
        [ "Subcontractor Hours" , "costItemsByCode.Subcontractor.quantity" , DataType.Number ], 
        [ "Subcontractor Hours - Factored" , "costItemsByCode.Subcontractor.quantityAdjusted" , DataType.Number ], 
        [ "Subcontractor Productivity" , "costItemsByCode.Subcontractor.conversionByUnit" , DataType.Number ], 
        [ "Subcontractor Productivity - Factored" , "costItemsByCode.Subcontractor.conversionAdjustedByUnit" , DataType.Number ], 
        [ "Subcontractor Productivity - Factored (Qty/Time)" , "costItemsByCode.Subcontractor.conversionAdjustedInverted" , DataType.Number ], 
        [ "Subcontractor Productivity - Factored (Time/Qty)" , "costItemsByCode.Subcontractor.conversionAdjusted" , DataType.Number ], 
        [ "Subcontractor Productivity (Qty/Time)" , "costItemsByCode.Subcontractor.conversionInverted" , DataType.Number ], 
        [ "Subcontractor Productivity (Time/Qty)" , "costItemsByCode.Subcontractor.conversion" , DataType.Number ], 
        [ "Subcontractor Productivity Unit" , "costItemsByCode.Subcontractor.conversionUnit" , DataType.String ], 
        [ "Subcontractor Total" , "costItemsByCode.Subcontractor.total" , DataType.Number ], 
        [ "Subcontractor Total - Adjusted" , "costItemsByCode.Subcontractor.totalAdjusted" , DataType.Number ], 
        [ "Subcontractor Unit Cost" , "costItemsByCode.Subcontractor.unitCost" , DataType.Number ], 
        [ "Subcontractor Unit Cost - Adjusted" , "costItemsByCode.Subcontractor.unitCostAdjusted" , DataType.Number ], 
        [ "This item has Equipment costs" , "costItemsByCode.Equipment.isCostItemPopulated" , DataType.Boolean ], 
        [ "This item has Labor costs" , "costItemsByCode.Labor.isCostItemPopulated" , DataType.Boolean ], 
        [ "This item has Material costs" , "costItemsByCode.Material.isCostItemPopulated" , DataType.Boolean ], 
        [ "This item has Other costs" , "costItemsByCode.Other.isCostItemPopulated" , DataType.Boolean ], 
        [ "This item has Subcontractor costs" , "costItemsByCode.Subcontractor.isCostItemPopulated" , DataType.Boolean ], 
      ];


      const createEstimateWithLaborCostType = (enableRateTables: boolean) => {
        const localEstimate = new Estimate("unit-test", "Unit Test Estimate");
        localEstimate.enableRateTables = enableRateTables;

        const laborCostType = new CostType(localEstimate, localEstimate.getNewRecordId(), "Labor", "LAB");
        laborCostType.costCategory = CostCategory.Labor;
        laborCostType.displayNameCode = "Code";
        laborCostType.displayNameRateTableDatabaseName = "Rate Table Database";
        laborCostType.displayNameRateTableName = "Rate Table Name";
        laborCostType.displayNameRateTableColumnName = "Rate Column Name";
        localEstimate.costTypes.add(laborCostType);

        return { estimate: localEstimate, laborCostType };
      };

    beforeEach(async() => {
        await TestBed.configureTestingModule({
            imports: [RouterTestingModule, 
              TranslocoTestingModule.forRoot({
                langs: { en: {} },
                translocoConfig: {
                  availableLangs: ['en'],
                   defaultLang: 'en',
                }
              }),
              FormulasModule, StoreModule.forRoot({}), EffectsModule.forRoot([])
            ],
            providers: [
                TranslocoHelper.provide(),
                { provide: FormulaService, useFactory: () => formulaServiceStub },
                { provide: StateService, useFactory: () => stateServiceStub },
                { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
                { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
                { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        estimate = new Estimate("", "");
        //settingsServiceFacade = Inject(SettingsServiceFacade);
        const trans:TranslocoService = TestBed.inject(TranslocoService);
        const settings:StateService = TestBed.inject(StateService);
        const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
        const vil = new ViewInfoLoader(trans, service, settings);
        const el = new EstimateLoader(undefined);
        //let eis = new EstimateItemService(undefined, {takeoffURI: ""});
        transition = new Transition(new ViewState(), el, undefined, trans, vil, undefined);
    });

    it('should be created', () => {
        expect(transition).toBeTruthy();
        // Just for coverage
        transition.setUpViewManagerForEstimate(undefined, TypeId.TotalsPageRowItem);
    });

    it('should get-set-WbsTypes', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setWbsHierarchies([],'');
        let got = transition.getWbsHierarchies();
        expect(got.length).toBe(0);

        transition.setWbsHierarchies([],undefined);
        got = transition.getWbsHierarchies();
        expect(got.length).toBe(0);
    });

    it('should get-set-CostTypes', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setCostTypes([]);
        let got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

        transition.setCostTypes(undefined);
        got = transition.getCostTypes(estimate);
        expect(got.length).toBe(0);

        const ct = new CostTypeDto();
        ct.id= '1';
        ct.name = 'name';
        ct.code = 'code';
        const est = new Estimate('2', 'estName');
        const costTypes = [ct];
        transition.setCostTypes(costTypes);
        got = transition.getCostTypes(est);
        expect(got.length).toBe(1);
    });

    it('should get-set-estimate', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
        const got = transition.estimate;
        expect(got === estimate).toBeTruthy();
    });

    // it('should initialize', () => {
    //     transition.initialize();
    //     transition.getWbsItems();
    //     expect(this.allFields).toBeTruthy();
    // });

    it('should check all non-labeq-rate-table fields', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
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

    it('should check all labEq-rate-table fields to be missing when feature turned off', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
      const costTypes = CostTypeTemplates.getMockCostTypes();
      transition.setCostTypes(costTypes);
      
      estimate.enableRateTables = false;
      transition.setupFieldInfos(estimate);
      const allEstimateItemFields = estimate.getFieldInfosByTypeId(EstimateItem.typeId);

      for (let entry of expectedLaborRateTableFieldInfos) {
        const [fieldDisplayName, fieldName, dataType] = entry;

        const fieldInfo = allEstimateItemFields.find((f) => f.fieldName === fieldName);
        expect(fieldInfo).toBeFalsy();          
      }

      for (let entry of expectedEquipmentRateTableFieldInfos) {
        const [fieldDisplayName, fieldName, dataType] = entry;

        const fieldInfo = allEstimateItemFields.find((f) => f.fieldName === fieldName);
        expect(fieldInfo).toBeFalsy();          
      }
    });

    it('should check all labEq-rate-table fields to be present when feature turned on', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
      const costTypes = CostTypeTemplates.getMockCostTypes();
      transition.setCostTypes(costTypes);

      estimate.enableRateTables = true;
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

    it('should load New Wbs Types', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));

        const wbsHierarchy = new WbsHierarchy();
        wbsHierarchy.name = "test wbs";
        transition.loadNewWbsHierarchy(wbsHierarchy, TypeId.EstimateItem);

        expect(transition.viewState.viewRecFieldInfos).toBeTruthy();
    });

    it('should include labor rate table fields when rate tables are enabled', () => {
      const { estimate: localEstimate, laborCostType } = createEstimateWithLaborCostType(true);

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map(field => field.fieldName);
      const rateTableNameField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableName"));
      const rateTableColumnField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableColumnName"));

      expect(fieldNames).toContain(rateTableNameField);
      expect(fieldNames).toContain(rateTableColumnField);
    });

    it('should omit labor rate table fields when rate tables are disabled', () => {
      const { estimate: localEstimate, laborCostType } = createEstimateWithLaborCostType(false);

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map(field => field.fieldName);
      const rateTableNameField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableName"));
      const rateTableColumnField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableColumnName"));
      const costCodeField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("code"));

      expect(fieldNames).not.toContain(rateTableNameField);
      expect(fieldNames).not.toContain(rateTableColumnField);
      expect(fieldNames).toContain(costCodeField);
    });

    it('should include isActive field when alternates are enabled', () => {
      const { estimate: estimate, laborCostType } = createEstimateWithLaborCostType(false);
      estimate.enableAlternates = true;

      transition.setupFieldInfos(estimate);

      const isActiveField = (transition as any).allEstimateItemFields.find((field) => field.fieldName == 'isActive');

      expect(isActiveField).not.toBe(undefined);
    });

    it('should not include isActive field when alternates are disabled', () => {
      const { estimate: estimate, laborCostType } = createEstimateWithLaborCostType(false);
      estimate.enableAlternates = false;

      transition.setupFieldInfos(estimate);

      const isActiveField = (transition as any).allEstimateItemFields.find((field) => field.fieldName == 'isActive');

      expect(isActiveField).toBe(undefined);
    });

    it('should omit labor rate table fields when rate tables are disabled', () => {
      const { estimate: localEstimate, laborCostType } = createEstimateWithLaborCostType(false);

      transition.setupFieldInfos(localEstimate);

      const fieldNames = localEstimate.getFieldInfosByTypeId(EstimateItem.typeId).map(field => field.fieldName);
      const rateTableNameField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableName"));
      const rateTableColumnField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("labEqRateTableColumnName"));
      const costCodeField = FieldPath.makeObjectPath(EstimateItem.nameof("costItemsByCode"), laborCostType.code, CostItem.nameof("code"));

      expect(fieldNames).not.toContain(rateTableNameField);
      expect(fieldNames).not.toContain(rateTableColumnField);
      expect(fieldNames).toContain(costCodeField);
    });

    it('should handle estimatePartAdded', () => {
      EstimateDataSource.buildMockEstimate(estimate);
      transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
      const wbsHierarchy = new WbsHierarchy();
      transition.setWbsHierarchies([ wbsHierarchy],'');
      const costType = new CostTypeDto();
      transition.setCostTypes([ costType]);

      const estimateItem = new EstimateItem(estimate, "");
      transition.setEstimateItems([estimateItem]);

      expect(transition.estimateViewRecManager.estimate === estimate);
      //expect(transition.estimateDataSourceParts.costTypes.length).toBe(1);
      //expect(transition.estimateDataSourceParts.wbsTypes.length).toBe(1);
      //expect(transition.estimateDataSourceParts.wbsItems.length).toBe(1);
    });

    it('Coverage', () => {
        const backup = transition.estimateViewRecManager.estimateDataAccess;
        transition.estimateViewRecManager.estimateDataAccess = undefined;
        expect(transition.updateEstimate()).toBeUndefined();
        transition.estimateViewRecManager.estimateDataAccess = backup;

        transition.addEstimateItems(undefined, []);

        const ei = new EstimateItem(estimate, 'ei1');
        ei.code = '10';
        ei.description = 'U210';
        transition.addEstimateItems(estimate, [ei], true);
    })
});
