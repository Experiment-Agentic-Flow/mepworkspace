// 'path' removed – not available in the Karma/webpack browser bundle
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
import { TotalsPageItemType, MarkupCalcType, TotalsPageItem } from '../../../data/totalspageitem';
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
import { importEstimateData } from './estimate-io';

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
// Helper: load a JSON fixture, wire all service spies, and trigger loadEstimateData.
// Can be called from any test inside this file.
// ---------------------------------------------------------------------------
function loadEstimateFixture(estimateId: string, component: EstimateComponent): void {
  const data = importEstimateData(estimateId, JSON.stringify(require(`./${estimateId}.json`)));

  // Wire up service mocks from the loaded fixture data
  const costTypeService = TestBed.inject(CosttypeService);
  spyOn(costTypeService, 'getAllCostTypes').and.returnValue(of(data.costTypes));

  const keyQuantityTypeService = TestBed.inject(KeyQuantityTypeService);
  spyOn(keyQuantityTypeService, 'getAllKeyQuantityTypes').and.returnValue(of(data.keyQuantityTypes));

  const wbsTypeService = TestBed.inject(WbsTypeService);
  spyOn(wbsTypeService, 'getWbsTypes').and.returnValue(of(data.wbsTypeDtos));

  const wbsItemService = TestBed.inject(WbsService);
  spyOn(wbsItemService, 'getWbsItems').and.returnValue(of(data.wbsItemDtos));
  spyOn(wbsItemService, 'getAllWbsEstimateIntersects').and.returnValue(of(data.wbsEstimateIntersects));

  const estimateItemService = TestBed.inject(EstimateItemService);
  spyOn(estimateItemService, 'getByEstimateId').and.returnValue(of(data.estimateItems));

  const estimateTotalsService = TestBed.inject(EstimateTotalsService);
  spyOn(estimateTotalsService, 'getEstimateTotalsByEstimateId').and.returnValue(of(data.estimateTotals));

  const labEqDataLoader = TestBed.inject(LabEqDataLoader);
  spyOn(labEqDataLoader, 'loadAll').and.returnValue(of(data.labEqAllData));

  // Set the estimate instance with the ID present in the fixture
  component.estimate = new Estimate(estimateId, estimateId);
  component.spreadsheet.initializeGrid();

  component.loadEstimateData(estimateId);

  tick();      // flush the forkJoin (all stubs return synchronous of(...))
  tick(1000);  // flush the setTimeout inside loadEstimateData's subscribe callback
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

  // ── Tests ──────────────────────────────────────────────────────────────────

  it('loads estimate items from JSON fixture (estimate-1.json)', fakeAsync(() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    //const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    const estimateId = 'estimate1';
    loadEstimateFixture(estimateId, component);

    // Export the post-load VM state for inspection
    exportEstimateOutput('estimate1-scenario1-before', component.estimate);

    // Assert items were loaded from the fixture properly - temporary
    const items = component.estimate.estimateItems.getAll();
    expect(items.length).toBe(10);
    // Verify the first item matches the fixture data
    const firstItem = items[0];
    expect(firstItem.description).toBe('SS 1');
    expect(firstItem.takeoffQuantity).toBe(38);
    expect(firstItem.costItemsByCode?.['Labor']?.rate).toBe(10);
    expect(firstItem.costItemsByCode?.['Material']?.rate).toBe(1);

    const changed = component.viewState.applyUserChange(items[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);
    
    expect(changed).toBeTrue();

    // Export the post-load VM state for inspection
    exportEstimateOutput('estimate1-scenario1-expected', component.estimate);

    validateEstimateCalculations(component.estimate, 'estimate1-scenario1-expected');
  }));
});

/**
 * Validates that the actual EstimateItem matches all fields specified in expectedValues.
 * Top-level scalar fields are compared directly; nested cost items are validated per
 * costTypeCode key (matching CostTypeDto.code).
 */
function validateEstimateCalculations(
  actualEstimate: Estimate,
  expectedDataScenarioId: string
): void {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const expectedRaw = require(`./${expectedDataScenarioId}.json`);

  const actualOutput = {
    items: actualEstimate.estimateItems.getAll(),
    totals: actualEstimate.totalsPageItems.getAll().map((tpi) => TotalsPageItem.toDto(tpi)),
  };

  const actualComparable = sanitizeEstimateComparisonValue(actualOutput);
  const expectedComparable = sanitizeEstimateComparisonValue(expectedRaw);

  const differences: string[] = [];
  collectDeepDifferences(expectedComparable, actualComparable, '$', differences);

  const maxReportedDifferences = 200;
  const reportedDifferences = differences.slice(0, maxReportedDifferences);
  const omittedDifferencesCount = differences.length - reportedDifferences.length;

  expect(differences).withContext(
    differences.length > 0
      ? `Estimate calculation mismatches (${differences.length}, showing ${reportedDifferences.length}${
        omittedDifferencesCount > 0 ? `, omitted ${omittedDifferencesCount}` : ''
      }):\n${reportedDifferences.join('\n')}`
      : 'Estimate calculation outputs match expected fixture'
  ).toEqual([]);
}

function sanitizeEstimateComparisonValue(value: unknown): unknown {
  const auditKeys = new Set([
    'lastModified', 'lastModifiedBy', 'lastModifiedById',
    'created', 'createdBy', 'createdById', 'lastModifiedOn'
  ]);

  const circularKeys = new Set([
    'estimate', 'estimateItems', 'totalsPageItems',
  ]);

  return JSON.parse(JSON.stringify(value, (key, currentValue) => {
    if (auditKeys.has(key) || circularKeys.has(key)) {
      return undefined;
    }
    if (currentValue === null) {
      return undefined;
    }
    return currentValue;
  }));
}

function collectDeepDifferences(
  expected: unknown,
  actual: unknown,
  path: string,
  differences: string[]
): void {
  if (expected === actual) {
    return;
  }

  const expectedIsArray = Array.isArray(expected);
  const actualIsArray = Array.isArray(actual);
  if (expectedIsArray || actualIsArray) {
    if (!expectedIsArray || !actualIsArray) {
      differences.push(`${path}: type mismatch (expected ${typeOfValue(expected)}, actual ${typeOfValue(actual)})`);
      return;
    }

    const expectedArray = expected as unknown[];
    const actualArray = actual as unknown[];

    if (expectedArray.length !== actualArray.length) {
      differences.push(`${path}: array length mismatch (expected ${expectedArray.length}, actual ${actualArray.length})`);
    }

    const maxLength = Math.max(expectedArray.length, actualArray.length);
    for (let index = 0; index < maxLength; index++) {
      collectDeepDifferences(expectedArray[index], actualArray[index], `${path}[${index}]`, differences);
    }
    return;
  }

  const expectedIsObject = isPlainObject(expected);
  const actualIsObject = isPlainObject(actual);
  if (expectedIsObject || actualIsObject) {
    if (!expectedIsObject || !actualIsObject) {
      differences.push(`${path}: type mismatch (expected ${typeOfValue(expected)}, actual ${typeOfValue(actual)})`);
      return;
    }

    const expectedObject = expected as Record<string, unknown>;
    const actualObject = actual as Record<string, unknown>;
    const keySet = new Set([...Object.keys(expectedObject), ...Object.keys(actualObject)]);

    for (const key of [...keySet].sort()) {
      collectDeepDifferences(expectedObject[key], actualObject[key], `${path}.${key}`, differences);
    }
    return;
  }

  if (typeof expected === 'number' && typeof actual === 'number') {
    const epsilon = 0.000001;
    if (Number.isFinite(expected) && Number.isFinite(actual) && Math.abs(expected - actual) <= epsilon) {
      return;
    }
  }

  differences.push(
    `${path}: expected ${formatValue(expected)} but got ${formatValue(actual)}`
  );
}

function isPlainObject(value: unknown): boolean {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function typeOfValue(value: unknown): string {
  if (Array.isArray(value)) {
    return 'array';
  }
  if (value === null) {
    return 'null';
  }
  return typeof value;
}

function formatValue(value: unknown): string {
  if (typeof value === 'string') {
    return `"${value}"`;
  }
  if (value === undefined) {
    return 'undefined';
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/**
 * Serialises the post-load view-model state of an estimate to a JSON file and
 * triggers a browser download named `<estimateId>-output.json`.
 *
 * Intended for use inside Karma/Jasmine tests to capture the computed state of
 * `EstimateComponent.estimate` after `loadEstimateData` has been called.
 *
 * Circular back-references (`estimate`, `estimateItems`, `totalsPageItems`)
 * are omitted from the output.  Null values and common audit fields are also
 * stripped to keep the file compact.
 *
 * @param description  - The description; used as the stem of the filename.
 * @param estimateItems  - All `EstimateItem` VM objects from `estimate.estimateItems.getAll()`.
 * @param totalsPageItems - All `TotalsPageItem` VM objects from `estimate.totalsPageItems.getAll()`.
 */
export function exportEstimateOutput(
  description: string,
  estimate: Estimate
): void {
  const auditKeys = new Set([
    'lastModified', 'lastModifiedBy', 'lastModifiedById',
    'created', 'createdBy', 'createdById', 'lastModifiedOn'
  ]);

  // Properties that carry circular back-references into the Estimate object graph.
  const circularKeys = new Set([
    'estimate', 'estimateItems', 'totalsPageItems',
  ]);

  const totalsPageItemDtos = estimate.totalsPageItems.getAll().map(tpi => TotalsPageItem.toDto(tpi));

  const output = {
    items: estimate.estimateItems.getAll(),
    totals: totalsPageItemDtos,
  };

  const json = JSON.stringify(output, (key, value) => {
    if (auditKeys.has(key) || circularKeys.has(key)) {
      return undefined;
    }
    if (value === null) {
      return undefined;
    }
    return value;
  }, 2);

  // Log to console as a fallback (visible in Karma terminal output / debug page).
  // console.log(`\n===== ${description}-output.json =====\n${json}\n===== END ${description}-output.json =====\n`);

  // POST to the Karma file-writer middleware so the JSON is written to
  // testreports/estimate-output/<description>.json on the local filesystem.
  // Only works when Karma is running on localhost (no-op in CI environments
  // where the middleware is not reachable or returns an error).
  fetch('/write-fixture', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: description, content: json }),
  }).catch((err) => {
    console.warn(`exportEstimateOutput: could not write ${description} to disk – ${err}`);
  });
}