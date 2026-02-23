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
import { exportEstimateOutput, importEstimateLoadData } from './estimate-data-importer-exporter';
import { EstimateLoadData } from './estimate-load-data';
import { collectDeepDifferences } from './object-difference-collector';
import { unitOfMeasureAndMetadata } from './default-units';

// ── Module-level unit-service mock (same pattern as estimate-calculations.spec.ts) ──

let unitServiceMock: jasmine.SpyObj<UnitService>;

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
function loadEstimateFixture(estimateId: string, scenarioName: string, component: EstimateComponent): void {
  const data = importEstimateLoadDataFromFile(scenarioName);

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
    const estimateId = 'e340c582-c12e-42e8-824a-725e3cfa1d45';
    loadEstimateFixture(estimateId, 'estimate1', component);

    // Export the post-load VM state for inspection
    exportEstimateOutputToTestReportsFile('estimate1-scenario1-before', component.estimate);

    // Assert items were loaded from the fixture properly - temporary
    const items = component.estimate.estimateItems.getAll();
    expect(items.length).toBe(10)
    // Verify the first item matches the fixture data
    const firstItem = items[0];
    expect(firstItem.description).toBe('SS 1');
    expect(firstItem.takeoffQuantity).toBe(38);
    expect(firstItem.costItemsByCode?.['Labor']?.rate).toBe(10);
    expect(firstItem.costItemsByCode?.['Material']?.rate).toBe(1);

    const changed = component.viewState.applyUserChange(items[0], 'takeoffQuantity', 20.0, ChangeMethod.CellEdit);
    
    expect(changed).toBeTrue();

    // Export the post-load VM state for inspection
    exportEstimateOutputToTestReportsFile('estimate1-scenario1-expected', component.estimate);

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
  // eslint-disable-next-line @typescript-eslint/no-var-requires TODOSS
  const expectedRaw = require(`./${expectedDataScenarioId}.json`);

  actualEstimate.wbsItems.getAll().forEach(wbsItem => {

  });

  const actualOutput = {
    items: actualEstimate.estimateItems.getAll(),
    totals: actualEstimate.totalsPageItems.getAll().map((tpi) => TotalsPageItem.toDto(tpi)),
  };

  const metadataKeysToRemove = new Set([
    'lastModified', 'lastModifiedBy', 'lastModifiedById',
    'created', 'createdBy', 'createdById', 'lastModifiedOn', 'createdOn', 'modifiedOn', 
    'customerId', 'applicationId'
  ]);
  const circularKeys = new Set([
    'estimate', 'estimateItems', 'totalsPageItems',
  ]);
  const differences: string[] = collectDeepDifferences(expectedRaw, actualOutput, metadataKeysToRemove, circularKeys);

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

function importEstimateLoadDataFromFile(scenarioName: string): EstimateLoadData {
  const jsonText = JSON.stringify(require(`./${scenarioName}.json`));
  return importEstimateLoadData(jsonText);
}

/**
 * Serialises the post-load view-model state of an estimate to a JSON file in the test-reports directory, for inspection and regression tracking.
 * Intended for use inside Karma/Jasmine tests to capture the computed state of `EstimateComponent.estimate`
 **/
function exportEstimateOutputToTestReportsFile(
  description: string,
  estimate: Estimate
): void {
  const json = exportEstimateOutput(estimate);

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
    console.warn(`exportEstimateOutput: could not write ${description} to disk - ${err}`);
  });
}