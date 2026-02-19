import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@mescius/wijmo.angular2.grid';
import { WjMenu, WjContextMenu } from '@mescius/wijmo.angular2.input';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of, Subject } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';

import { EstimateComponent } from '../estimate.component';
import {
  AssembliesFacade,
  AssemblyFormulaRepository,
  CostLibrariesFacade,
  CostLibraryItemService,
  DuplicateImage,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostLibraryAssemblyServiceStub, CostLibrariesFacadeStub } from '@hcworkspace/ecui/shared/cost-library/data-access-testing';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto, CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostTypeServiceStub } from '@hcworkspace/ecui/shared/cost-types/data-access-testing';
import { KeyQuantityTypeService, KeyQuantityTypeDto } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';
import {
  WbsLoadSaveService,
  WbsHierarchy,
  WbsEstimateIntersectDto,
  WbsTypeDto,
  WbsTypeClients,
  WbsItemDto,
  WbsTypeService,
  WbsService,
  WorkBreakdownStructuresConfig,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsCreateComponent } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import {
  EstimateItemService,
  EstimateTotalsService,
  EstimateService,
  EstimatesFacade,
  MEPEstimateDto,
  EstimateItemsFacade,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  EstimatesFacadeStub,
} from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
import { EstimateItemServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-items.service.spec';
import { EstimateItemHistoryServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-item-history.service.spec';
import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';
import { CostItemDto, EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { ProjectViewDto, ProjectViewService } from '@hcworkspace/ecui/shared/projects/data-access';
import {
  Estimate,
  EstimateItem,
  EstimateChangeNotifier,
  ItemExplorerComponent,
  SharedEstimatesFeatureModule,
  TotalsPageItemDto,
} from '@hcworkspace/ecui/shared/estimates/feature';
import { TotalsPageItemType, MarkupCalcType } from '../../../data/totalspageitem';
import {
  UnitRepository,
  UnitService,
  UnitOfMeasureAndMetadata,
  UnitsFacade,
} from '@hcworkspace/ecui/shared/units/data-access';
import {
  LabEqDataLoader,
  LabEqAllData,
  ChooseCrewComponent,
  SharedLabEqDbFeatureModule,
} from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { LaborEquipDatabasesConfig, SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  LabEqDbsFacadeStub,
  DatabaseServiceStub,
  LabEqTradeServiceStub,
  CrewServiceStub,
  RateTableServiceStub,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import {
  UiCommonModule,
  UserAppSettingManager,
  ChooseBoxComponent,
  ViewState,
} from '@hcworkspace/ecui/ui-common';
import { StateService as EcuiUiCommonStateService } from '@hcworkspace/ecui/ui-common';
import {
  ItemFormItemRowComponent,
  ItemFormCostRowComponent,
  ItemFormGrandRowComponent,
  AddEstimateItemComponent,
} from '@hcworkspace/ecui/shared/components';
import { FormatDatePipe, MultiWindowMessage, MultiWindowManager } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulaEngineServiceStub } from '@hcworkspace/ecui/shared/formula-engine/data-access-testing';
import {
  FormulaServiceStub,
  FormulaRepositoryStub,
} from '@hcworkspace/ecui/shared/formulas/data-access-testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  TakeoffCalculatorComponent,
  TakeoffCalculatorService,
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { SpreadsheetComponent, TwineSpreadsheetModule } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { StateService } from '../../../application-services/state.service';
import { EstimateInfoComponent } from '../estimate-info/estimate-info.component';
import { EstimateWbsComponent } from '../estimate-wbs/estimate-wbs/estimate-wbs.component';
import { LinkedMeasurementsService } from '../services/update-from-linked-measurements/linked-measurements.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';

// ── Module-level unit-service mock (same pattern as estimate-calculations.spec.ts) ──

let unitServiceMock: jasmine.SpyObj<UnitService>;

const unitOfMeasureAndMetadata: UnitOfMeasureAndMetadata = {
  uom: [
    {
      id: '222c01eb-d9cf-459a-8fa4-fe3119aae280',
      name: 'Count',
      code: 'count',
      unitSystemId: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
      unitSystemIndex: 0,
      unitTypeId: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
      defaultConversionUnitCode: '',
      aliasCodes: 'cnt',
      definition: '',
      convertMultiply: 1.0,
      convertDivide: 1.0,
      dimensionLength: 0,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
      isDefault: true,
      isDeleted: false,
      isBaseUnit: true,
    },
    {
      id: '2a872d8b-fa05-42f8-90b2-e2bb5f30e80a',
      name: 'Each',
      code: 'each',
      unitSystemId: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
      unitSystemIndex: 0,
      unitTypeId: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
      defaultConversionUnitCode: '',
      aliasCodes: 'ea, EA',
      definition: '1*count',
      convertMultiply: 1.0,
      convertDivide: 1.0,
      dimensionLength: 0,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
      isDefault: true,
      isDeleted: false,
      isBaseUnit: false,
    },
    {
      id: 'a13bde1f-057b-4537-8d3e-cbdc9e4d4a8f',
      name: 'Feet',
      code: 'ft',
      unitSystemId: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
      unitSystemIndex: 2,
      unitTypeId: 'b977471c-fe25-41ad-aab5-7f7af8dff7b2',
      defaultConversionUnitCode: 'm',
      aliasCodes: 'FT',
      definition: '0.3048*m',
      convertMultiply: 0.3048,
      convertDivide: 1.0,
      dimensionLength: 1,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
      isDefault: true,
      isDeleted: false,
      isBaseUnit: false,
    },
    {
      id: '44c45139-123c-431d-8e92-013f3aed2a44',
      name: 'Square Feet',
      code: 'sqft',
      unitSystemId: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
      unitSystemIndex: 2,
      unitTypeId: '22c80a4c-4d3b-49b8-80ec-3abc898e9a54',
      defaultConversionUnitCode: 'm2',
      aliasCodes: 'sf, SF',
      definition: '1*ft^2',
      convertMultiply: 0.09290304,
      convertDivide: 1.0,
      dimensionLength: 2,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
      isDefault: true,
      isDeleted: false,
      isBaseUnit: false,
    },
  ],
  unitType: [
    {
      id: 'cf78f8e9-4391-478b-ad4f-f344f665eca2',
      typeName: 'Count',
      localizedTypeName: 'Count',
      iconName: 'hashtag',
      dimensionLength: 0,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
    },
    {
      id: 'b977471c-fe25-41ad-aab5-7f7af8dff7b2',
      typeName: 'Length',
      localizedTypeName: 'Length',
      iconName: 'measure-vertical',
      dimensionLength: 1,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
    },
    {
      id: '22c80a4c-4d3b-49b8-80ec-3abc898e9a54',
      typeName: 'Area',
      localizedTypeName: 'Area',
      iconName: 'design',
      dimensionLength: 2,
      dimensionTime: 0,
      dimensionWeight: 0,
      dimensionMoney: 0,
    },
  ],
  unitSystem: [
    {
      id: '8fc22d2e-2fe1-44da-b095-511117c2a3b7',
      systemIndex: 0,
      systemName: 'None',
      localizedSystemName: 'None',
    },
    {
      id: '2f5de8bb-60bc-4357-b993-2c7ed877225d',
      systemIndex: 1,
      systemName: 'Metric',
      localizedSystemName: 'Metric',
    },
    {
      id: '03fa1b21-5b18-4fee-8fb6-2def7b5ecd6d',
      systemIndex: 2,
      systemName: 'US Customary',
      localizedSystemName: 'US Customary',
    },
  ],
};

// ── Local copy of estCompBeforeEachAsync (from estimate.component.spec.ts)
// Changes vs. original:
//   • unitRepositoryStub removed; real UnitRepository provided instead
//   • UnitServiceStub.provide() replaced by { provide: UnitService, useFactory: () => unitServiceMock }
// ────────────────────────────────────────────────────────────────────────────
async function estCompBeforeEachAsync() {
  unitServiceMock = jasmine.createSpyObj<UnitService>('UnitService', ['getUnitsMetaData']);
  unitServiceMock.getUnitsMetaData.and.returnValue(of(unitOfMeasureAndMetadata));

  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({ Twine_LaborRateTables: true });
    },
    get flagsLoaded$() {
      return of(true);
    },
  };

  const estimateServiceStub = <any>{
    getById(id: string) {
      const estimate = new MEPEstimateDto();
      estimate.id = id;
      estimate.name = `Estimate ${id}`;
      estimate.projectId = id;
      estimate.createdDate = new Date();
      return of(estimate);
    },
    update(dto: any) {
      return of(dto);
    },
  };

  const projectViewServiceStub = <any>{
    getForProject(id: string) {
      return of([]);
    },
  };

  const navigationFacadeStub = {
    setIsSidebarExpanded() {},
  };

  const stateServiceStub = <any>{
    get userSettings$() {
      return of({ value: { addItemsToEstimateBrowser: undefined, views: {} } });
    },
    saveUserSettings: () => {},
    clearSelectedAnnotationGroup: () => {},
    linkAnnotationGroup: (groupId: string, takeoffId: string) => {},
    unlinkTakeoffs: (unlinkTakeoffIds) => {},
  };

  const estimateItemFacadeStub = <any>{
    selectEstimateItem() {},
    clearEstimateItemsState() {},
  };

  const unitsFacadeStub = <any>{
    loadAllUnitOfMeasureAndMetadata() {},
  };

  const costLibraryItemServiceStub = <any>{
    uploadImage(formData: FormData) {},
    duplicateImage(items: DuplicateImage) {
      return of({ items: undefined });
    },
    getItemsByIds() {
      return of([]);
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

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of([]);
    },
    get error$() {
      return of('error');
    },
    loadAllAssemblies: (value: any) => {},
    clearAssemblyError() {},
  };

  const assemblyFormulaRepositoryStub = <any>{
    getFormulas() { return of([]); },
    getAssemblyFormulaById() { return of(undefined); },
    getAssemblyMemberFormulaById() { return of(undefined); },
    reset() {},
  };

  const linkedMeasurementsServiceStub = <LinkedMeasurementsService>{
    getUpdatedValuesFromOneChangedMeasurement(
      estimateItems: Map<string, EstimateItem>,
      measurement: Measurement,
    ) {
      return of({ itemsWithOutOfSyncMeasurements: [] });
    },
  };

  const messageSubject = new Subject<MultiWindowMessage>();

  const multiWindowManager = {
    multiWindowMessage$: messageSubject.asObservable(),
    registerAsListener: jasmine.createSpy('registerAsListener'),
    isAnyChildRegistered: jasmine.createSpy('isAnyChildRegistered'),
    sendMessageToChild: jasmine.createSpy('sendMessageToChild'),
    promoteToParent: jasmine.createSpy('promoteToParent'),
    unregister: jasmine.createSpy('unregister'),
  };

  let takeoffCalculatorService: TakeoffCalculatorService;
  takeoffCalculatorService = MockService(TakeoffCalculatorService);
  takeoffCalculatorService.changes$ = EMPTY;

  let store = {};
  const mockLocalStorage = {
    getItem: (key: string): string => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => { store[key] = `${value}`; },
    removeItem: (key: string) => delete store[key],
    clear: () => { store = {}; },
  } as unknown as Storage;

  spyOnProperty(window, 'localStorage', 'get').and.returnValue(mockLocalStorage);

  await TestBed.configureTestingModule({
    imports: [
      SharedEstimatesFeatureModule,
      RouterTestingModule,
      FormsModule,
      HttpClientModule,
      UiCommonModule,
      TwineSpreadsheetModule,
      StoreModule.forRoot({}),
      TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        },
      }),
      FormulasModule,
      SharedLabEqDbDataAccessModule.forRoot(new LaborEquipDatabasesConfig()),
      SharedLabEqDbFeatureModule,
      EffectsModule.forRoot([]),
      FormatDatePipe,
    ],
    declarations: [
      EstimateComponent,
      WjMenu,
      WjContextMenu,
      WjFlexGrid,
      WjFlexGridColumn,
      WjFlexGridCellTemplate,
      EstimateInfoComponent,
      WbsCreateComponent,
      EstimateWbsComponent,
      ChooseBoxComponent,
      ChooseCrewComponent,
      ItemExplorerComponent,
      ItemFormItemRowComponent,
      ItemFormCostRowComponent,
      ItemFormGrandRowComponent,
      MockComponent(AddEstimateItemComponent),
      TakeoffCalculatorComponent,
      SpreadsheetComponent,
    ],
    providers: [
      { provide: Store },
      { provide: CostLibraryConfig, useValue: {} },
      { provide: ActivatedRoute, useValue: { params: of({ projectId: '1' }) } },
      { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      { provide: StateService, useFactory: () => stateServiceStub },
      { provide: EcuiUiCommonStateService, useFactory: () => stateServiceStub },
      { provide: EstimateService, useFactory: () => estimateServiceStub },
      { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      { provide: ProjectViewService, useFactory: () => projectViewServiceStub },
      // UnitService spy + real UnitRepository (replaces unitRepositoryStub + UnitServiceStub)
      { provide: UnitService, useFactory: () => unitServiceMock },
      UnitRepository,
      { provide: EstimateItemsFacade, useFactory: () => estimateItemFacadeStub },
      { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
      { provide: MultiWindowManager, useValue: multiWindowManager },
      { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
      { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
      { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      { provide: LinkedMeasurementsService, useFactory: () => linkedMeasurementsServiceStub },
      LabEqDbsFacadeStub.provide(),
      { provide: AssemblyFormulaRepository, useFactory: () => assemblyFormulaRepositoryStub },
      CostLibrariesFacadeStub.provide(),
      CostLibraryAssemblyServiceStub.provide(),
      CostTypeServiceStub.provide(),
      KeyQuantityTypeServiceStub.provide(),
      EstimatesFacadeStub.provide(),
      EstimateItemHistoryServiceStub.provide(),
      EstimateItemServiceStub.provide(),
      EstimateTotalsServiceStub.provide(),
      FormulaServiceStub.provide(),
      FormulaEngineServiceStub.provide(),
      FormulaRepositoryStub.provide(),
      { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: '' } },
      DatabaseServiceStub.provide(),
      LabEqTradeServiceStub.provide(),
      CrewServiceStub.provide(),
      RateTableServiceStub.provide(),
      provideZoneChangeDetection(),
    ],
  }).compileComponents();
}

// ---------------------------------------------------------------------------
// High-level integration test: EstimateComponent.loadEstimateData
//
// Uses the full SharedEstimatesFeatureModule TestBed (via local estCompBeforeEachAsync)
// and spies on the 8 data services forkJoined in loadEstimateData to return
// the same fixture data as the reference test in estimate-calculations.spec.ts.
//
// Stage 1 (current): call loadEstimateData, apply a user change, validate.
// Stage 2 (future):  read inputs & expected results from JSON fixture files.
// ---------------------------------------------------------------------------

fdescribe('EstimateComponent.loadEstimateData', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;

  // ── TestBed setup ──────────────────────────────────────────────────────────
  beforeEach(async () => {
    await estCompBeforeEachAsync();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    // detectChanges triggers ngOnInit → getEstimateData() with default empty stubs,
    // and initialises @ViewChild fields (customAutoCompleteEditor, estimateStatusBar, etc.).
    fixture.detectChanges();
  });

  // ── Test ───────────────────────────────────────────────────────────────────
  it('loads estimate items and recalculates costs after a takeoffQuantity change', fakeAsync(() => {

    // 1. Spy on the 8 services forkJoined inside loadEstimateData
    const costTypeSvc = TestBed.inject(CosttypeService);
    spyOn(costTypeSvc, 'getAllCostTypes').and.returnValue(of(getCostTypeDtos()) as any);

    const kqSvc = TestBed.inject(KeyQuantityTypeService);
    spyOn(kqSvc, 'getAllKeyQuantityTypes').and.returnValue(of(getKeyQuantityTypeDtos()) as any);

    const wbsTypeSvc = TestBed.inject(WbsTypeService);
    spyOn(wbsTypeSvc, 'getWbsTypes').and.returnValue(of(getWbsTypeDtos()) as any);

    const wbsItemSvc = TestBed.inject(WbsService);
    spyOn(wbsItemSvc, 'getWbsItems').and.returnValue(of(getWbsItemDtos()) as any);
    spyOn(wbsItemSvc, 'getAllWbsEstimateIntersects').and.returnValue(of(getWbsEstimateIntersectDtos()) as any);

    const eiSvc = TestBed.inject(EstimateItemService);
    spyOn(eiSvc, 'getByEstimateId').and.returnValue(of(getEstimateItemDtos()) as any);

    const totSvc = TestBed.inject(EstimateTotalsService);
    spyOn(totSvc, 'getEstimateTotalsByEstimateId').and.returnValue(of(getTotalsPageItemDtos()) as any);

    const labEqLoader = TestBed.inject(LabEqDataLoader);
    spyOn(labEqLoader, 'loadAll').and.returnValue(of(getLabEqAllData()));

    // ProjectViewService is already stubbed in estCompBeforeEachAsync to return of([]),
    // so no additional spy is needed for getForProject.

    // 2. Set the estimate instance that gotEstimateData will bind its data to.
    //    This ensures setupEstimateDataAccess() uses a known Estimate with the ID the stubs expect.
    component.estimate = new Estimate('estimateId', 'estimateName');

    // Required by the spreadsheet component before loadEstimateData is called
    // (mirrors the pattern used by setupGrid in estimate.component.spec.ts).
    component.spreadsheet.initializeGrid();

    // 3. Invoke the method under test
    component.loadEstimateData('estimateId');

    tick();      // flush the forkJoin (all stubs return synchronous of(...))
    tick(1000);  // flush the setTimeout inside loadEstimateData's subscribe callback

    // 4. Assert initial loaded state
    const items = component.estimate.estimateItems.getAll();
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].takeoffQuantity).toBe(10);

    // 5. Apply a user change to item[0]'s takeoffQuantity
    component.viewState.applyUserChange(items[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);

    // 6. Validate recalculated values
    // Labor  (costTypeId='1'): conversionFlags=0 (HasRate only), conversion=0.2 (=2h/10ea)
    //   unitCost = rate(45) * 0.2 = 9  |  After qty 10→20: quantity=4, total=180
    // Material (costTypeId='2'): conversionFlags=3 (ConversionZeroIsOne|HasUnit), conversion=1
    //   unitCost = 12.5               |  After qty 10→20: quantity=20, total=250
    const laborUnitCost    = 45 * 2 / 10;  // 9
    const materialUnitCost = 12.5;

    validateEstimateItem(items[0], {
      takeoffQuantity:         20,
      takeoffQuantityAdjusted: 20,
      totalUnitCost:           laborUnitCost + materialUnitCost,           // 21.5
      total:                   20 * (laborUnitCost + materialUnitCost),    // 430
      grossUnitCost:           laborUnitCost + materialUnitCost,
      grossTotal:              20 * (laborUnitCost + materialUnitCost),
      costs: {
        labor: {
          quantity:         20 * (2 / 10),  // 4
          quantityAdjusted: 20 * (2 / 10),
          total:            laborUnitCost * 20,    // 180
          totalAdjusted:    laborUnitCost * 20,
          grossTotal:       laborUnitCost * 20,
          grossUnitCost:    laborUnitCost,          // 9
        },
        material: {
          quantity:         20,                    // 20
          quantityAdjusted: 20,
          total:            materialUnitCost * 20, // 250
          totalAdjusted:    materialUnitCost * 20,
          grossTotal:       materialUnitCost * 20,
          grossUnitCost:    materialUnitCost,       // 12.5
        },
      },
    });
  }));
});

// ── Fixture data factories ─────────────────────────────────────────────────
// These mirror the functions in estimate-calculations.spec.ts so both suites
// exercise identical data.  In the JSON-fixture stage these will be replaced
// by file-based loaders.

function getCostTypeDtos(): CostTypeDto[] {
  return [
    {
      id: '1',
      code: 'labor',
      name: 'Labor',
      order: 1,
      iconName: 'user',
      costCategory: CostCategory.Labor,
      lastModified: undefined,
      quantityAdjustmentMethod: 1,
      costAdjustmentMethod: 1,
      conversionFlags: 0,
      displayNameCode: 'Crew',
      displayNameConversion: 'Productivity',
      displayNameConversionAdjusted: 'Productivity - Factored',
      displayNameConversionUnit: 'Productivity Unit',
      displayNameQuantity: 'Hours',
      displayNameQuantityAdjustment: 'Factor',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Hours - Factored',
      displayNameUnit: '',
      displayNameRate: 'Rate',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Rate - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
    } as CostTypeDto,
    {
      id: '2',
      code: 'material',
      name: 'Material',
      order: 2,
      iconName: 'material_cost',
      costCategory: CostCategory.Material,
      lastModified: undefined,
      quantityAdjustmentMethod: 1,
      costAdjustmentMethod: 1,
      conversionFlags: 1 | 2,
      displayNameCode: 'Price Link',
      displayNameConversion: 'Conversion',
      displayNameConversionAdjusted: 'Conversion with Waste',
      displayNameConversionUnit: '',
      displayNameQuantity: 'Quantity',
      displayNameQuantityAdjustment: 'Waste',
      displayNameQuantityAdjustmentMethod: '',
      displayNameQuantityAdjusted: 'Quantity with Waste',
      displayNameUnit: 'Unit',
      displayNameRate: 'Price',
      displayNameCostAdjustment: 'Adjustment',
      displayNameCostAdjustmentMethod: '',
      displayNameRateAdjusted: 'Price - Adjusted',
      displayNameUnitCost: 'Unit Cost',
      displayNameUnitCostAdjusted: 'Unit Cost - Adjusted',
      displayNameTotal: 'Total',
      displayNameTotalAdjusted: 'Total - Adjusted',
      displayNameGrossUnitCost: 'Gross Unit Cost',
      displayNameGrossTotal: 'Gross Total',
    } as CostTypeDto,
  ];
}

function getKeyQuantityTypeDtos(): KeyQuantityTypeDto[] {
  return [
    {
      id: 'kqt-1',
      name: 'Pipe Length',
      createdBy: 'admin',
      createdById: 'user-1',
      created: new Date('2024-01-01'),
      lastModifiedBy: 'admin',
      lastModifiedById: 'user-1',
      lastModified: new Date('2024-01-01'),
      isDeleted: false,
    } as KeyQuantityTypeDto,
    {
      id: 'kqt-2',
      name: 'Duct Area',
      createdBy: 'admin',
      createdById: 'user-1',
      created: new Date('2024-01-01'),
      lastModifiedBy: 'admin',
      lastModifiedById: 'user-1',
      lastModified: new Date('2024-01-01'),
      isDeleted: false,
    } as KeyQuantityTypeDto,
  ];
}

function getWbsTypeDtos(): WbsTypeDto[] {
  const hierId = 'wbs-hier-1';
  return [
    {
      id: hierId,
      code: 'phase',
      name: 'Phase',
      order: 0,
      parentWorkBreakDownTypeId: hierId,
      rootWorkBreakDownTypeId: hierId,
      wbsTypeClient: WbsTypeClients.estimate,
      isJobCostCategory: false,
      isOnline: true,
      isDefault: false,
      wbses: undefined,
    } as WbsTypeDto,
    {
      id: 'wbs-type-1',
      code: 'task',
      name: 'Task',
      order: 1,
      parentWorkBreakDownTypeId: hierId,
      rootWorkBreakDownTypeId: hierId,
      wbsTypeClient: WbsTypeClients.estimate,
      isJobCostCategory: false,
      isOnline: true,
      isDefault: false,
      wbses: undefined,
    } as WbsTypeDto,
  ];
}

function getWbsItemDtos(): WbsItemDto[] {
  return [
    {
      id: 'wbs-item-1',
      code: 'T01',
      name: 'Rough-In',
      keyQuantityType: '',
      unit: 'EA',
      parentWorkBreakDownId: undefined,
      workBreakDownTypeId: 'wbs-type-1',
      rootWorkBreakDownTypeId: 'wbs-hier-1',
      lastModified: undefined,
      lastModifiedBy: '',
    } as WbsItemDto,
    {
      id: 'wbs-item-2',
      code: 'T02',
      name: 'Finish',
      keyQuantityType: '',
      unit: 'EA',
      parentWorkBreakDownId: undefined,
      workBreakDownTypeId: 'wbs-type-1',
      rootWorkBreakDownTypeId: 'wbs-hier-1',
      lastModified: undefined,
      lastModifiedBy: '',
    } as WbsItemDto,
  ];
}

function getWbsEstimateIntersectDtos(): WbsEstimateIntersectDto[] {
  return [];
}

function getEstimateItemDtos(): EstimateItemDto[] {
  const makeItem = (
    id: string,
    code: string,
    description: string,
    takeoffQuantity: number,
    wbsItemId: string,
    laborQuantity: number,
    laborRate: number,
    materialQuantity: number,
    materialRate: number,
  ): EstimateItemDto => ({
    id,
    customerId: 'customer-1',
    applicationId: 'app-1',
    isDeleted: false,
    lastModified: new Date('2024-01-01'),
    lastModifiedBy: 'admin',
    lastModifiedById: 'user-1',
    created: new Date('2024-01-01'),
    createdBy: 'admin',
    createdById: 'user-1',
    costLibraryId: '',
    costLibraryItemId: '',
    estimateId: 'estimateId',
    formulaId: '',
    parentItemId: '',
    assemblyHeaderId: '',
    assemblyMemberId: '',
    order: 0,
    code,
    description,
    takeoffQuantity,
    takeoffUnit: 'EA',
    keyQuantityType: '',
    takeoffQuantityAdjusted: takeoffQuantity,
    takeoffQuantityMultiplier: 1,
    totalUnitCost: laborRate + materialRate,
    total: takeoffQuantity * (laborRate + materialRate),
    grossUnitCost: laborRate + materialRate,
    grossTotal: takeoffQuantity * (laborRate + materialRate),
    partNumber: '',
    priceCode: '',
    note: '',
    memo: '',
    imageId: '',
    imageName: '',
    isTaxable: true,
    workBreakDownIds: { 'wbs-type-1': wbsItemId },
    canvasLinks: {},
    passesByNumber: {},
    takeoffId: '',
    costs: {
      // Keyed by cost type CODE (matches CostTypeDto.code used for costItemsByCode lookup)
      labor: {
        code: '',
        costTypeId: '1',
        costCenterId: '',
        jobCostCategoryId: '',
        costCategory: 'Labor',
        // conversion = hours-per-unit-of-takeoff. 2h labor / 10 EA = 0.2
        // unitCost = rate(45) * conversion(0.2) = 9
        conversion: laborQuantity / takeoffQuantity,
        conversionAdjusted: laborQuantity / takeoffQuantity,
        quantity: laborQuantity,
        quantityAdjustment: 0,
        quantityAdjustmentMethod: 1,
        quantityAdjusted: laborQuantity,
        unit: '',
        rate: laborRate,
        rateAdjusted: laborRate,
        costAdjustment: 0,
        costAdjustmentMethod: 1,
        unitCost: laborRate * laborQuantity / takeoffQuantity,
        unitCostAdjusted: laborRate * laborQuantity / takeoffQuantity,
        total: laborQuantity * laborRate,
        totalAdjusted: laborQuantity * laborRate,
        grossTotal: laborQuantity * laborRate,
        grossUnitCost: laborRate * laborQuantity / takeoffQuantity,
        flags: 0,
        labEqDatabaseId: '',
        labEqRateTableName: '',
        labEqRateTableColumnName: '',
      } as CostItemDto,
      material: {
        code: '',
        costTypeId: '2',
        costCenterId: '',
        jobCostCategoryId: '',
        costCategory: 'Material',
        conversion: 1,
        conversionAdjusted: 1,
        quantity: materialQuantity,
        quantityAdjustment: 0,
        quantityAdjustmentMethod: 1,
        quantityAdjusted: materialQuantity,
        unit: 'EA',
        rate: materialRate,
        rateAdjusted: materialRate,
        costAdjustment: 0,
        costAdjustmentMethod: 1,
        unitCost: materialRate,
        unitCostAdjusted: materialRate,
        total: materialQuantity * materialRate,
        totalAdjusted: materialQuantity * materialRate,
        grossTotal: materialQuantity * materialRate,
        grossUnitCost: materialRate,
        flags: 3,
        labEqDatabaseId: '',
        labEqRateTableName: '',
        labEqRateTableColumnName: '',
      } as CostItemDto,
    },
  });

  return [
    makeItem('ei-1', '100', '3" PVC Pipe',         10, 'wbs-item-1', 2.0, 45.00, 10, 12.50),
    makeItem('ei-2', '101', '4" PVC Elbow 90',      4, 'wbs-item-1', 0.5, 45.00,  4,  8.75),
    makeItem('ei-3', '102', '3" Gate Valve',         2, 'wbs-item-1', 1.0, 45.00,  2, 35.00),
    makeItem('ei-4', '200', 'Copper Coupling 1/2"',  8, 'wbs-item-2', 0.3, 48.00,  8,  4.20),
    makeItem('ei-5', '201', 'Soldering Flux',        2, 'wbs-item-2', 0.2, 48.00,  2,  6.00),
  ];
}

function getProjectViews(): ProjectViewDto[] {
  return [];
}

function getTotalsPageItemDtos(): TotalsPageItemDto[] {
  return [
    {
      id: 'tpi-net-costs',
      name: 'Net Costs',
      estimateId: 'estimateId',
      type: TotalsPageItemType.NetCosts,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: [],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 0,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-overhead',
      name: 'Overhead',
      estimateId: 'estimateId',
      type: TotalsPageItemType.Markup,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 10,
      tag: '',
      active: true,
      allocatable: true,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: ['tpi-net-costs'],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 1,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-subtotal',
      name: 'Subtotal',
      estimateId: 'estimateId',
      type: TotalsPageItemType.Subtotal,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: ['tpi-net-costs', 'tpi-overhead'],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 2,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
    {
      id: 'tpi-grand-total',
      name: 'Grand Total',
      estimateId: 'estimateId',
      type: TotalsPageItemType.GrandTotal,
      rowType: 0,
      calcType: MarkupCalcType.Percent,
      value: 0,
      tag: '',
      active: true,
      allocatable: false,
      applyToOnlyTaxableItems: false,
      excludeFromReports: false,
      compoundingSubtotal: false,
      restrictToCostTypes: [],
      applyToMarkupsAndTotals: [],
      conditions: [],
      colorItemText: '',
      colorItemBkgd: '',
      isDeleted: false,
      order: 3,
      lastModified: undefined,
      lastModifiedBy: '',
      lastModifiedById: '',
      created: undefined,
      createdBy: '',
      createdById: '',
    } as TotalsPageItemDto,
  ];
}

function getLabEqAllData(): LabEqAllData {
  return {
    databases: [],
    trades: [],
    crews: [],
    rateTables: [],
    rateTableMembers: [],
  };
}

/**
 * Validates that the actual EstimateItem matches all fields specified in expectedValues.
 * Top-level scalar fields are compared directly; nested cost items are validated per
 * costTypeCode key (matching CostTypeDto.code).
 */
function validateEstimateItem(
  item: EstimateItem,
  expectedValues: Record<string, any>,
): void {
  const { costs: expectedCosts, ...topLevelFields } = expectedValues;

  for (const [field, expected] of Object.entries(topLevelFields)) {
    expect(item[field])
      .withContext(`EstimateItem.${field}`)
      .toBeCloseTo(expected, 5);
  }

  if (expectedCosts) {
    for (const [costTypeCode, costFields] of Object.entries(
      expectedCosts as Record<string, Record<string, number>>,
    )) {
      const costItem = item.costItemsByCode?.[costTypeCode];
      expect(costItem)
        .withContext(`CostItem for costTypeCode='${costTypeCode}'`)
        .toBeDefined();
      if (!costItem) continue;

      for (const [field, expected] of Object.entries(costFields)) {
        expect(costItem[field])
          .withContext(`CostItem[costTypeCode='${costTypeCode}'].${field}`)
          .toBeCloseTo(expected, 5);
      }
    }
  }
}
