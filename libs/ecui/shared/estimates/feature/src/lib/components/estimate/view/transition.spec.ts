import { WbsHierarchy } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { CostTypeDto, CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";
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

      const createEstimateWithLaborCostType = (enableRateTables: boolean) => {
        const localEstimate = new Estimate("unit-test", "Unit Test Estimate");
        localEstimate.enableRateTables = enableRateTables;

        const laborCostType = new CostType(localEstimate, localEstimate.getNewRecordId(), "Labor", "LAB");
        laborCostType.costCategory = CostCategory.Labor;
        laborCostType.displayNameCode = "Code";
        laborCostType.displayNameLabEqDatabaseName = "Database";
        laborCostType.displayNameLabEqRateTableName = "Rate Table";
        laborCostType.displayNameLabEqRateTableColumnName = "Rate Column";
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

    // TODO: - skip this for build failure
    xit('should setupFieldInfos', () => {
        EstimateDataSource.buildMockEstimate(estimate);
        transition.setEstimate(estimate, new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier));
        const costType = new CostTypeDto();
        transition.setCostTypes([ costType]);
        transition.setupFieldInfos(estimate);

        expect(transition.viewState.viewRecFieldInfos).toBeTruthy();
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
