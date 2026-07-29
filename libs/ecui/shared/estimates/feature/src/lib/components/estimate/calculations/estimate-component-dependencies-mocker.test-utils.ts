import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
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
  CostLibraryAssemblyService,
  CostLibraryItemService,
  DuplicateImage,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { CostLibrariesFacadeStub } from '@hcworkspace/ecui/shared/cost-library/data-access-testing';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { KeyQuantityTypeService } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';
import {
  WbsTypeService,
  WbsService,
  WorkBreakdownStructuresConfig,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsCreateComponent } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import {
  EstimateItemService,
  EstimateTotalsService,
  EstimateService,
  MEPEstimateDto,
  EstimateItemsFacade,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimatesFacadeStub } from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
import { EstimateItemHistoryServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-item-history.service.spec';
import { ProjectViewService } from '@hcworkspace/ecui/shared/projects/data-access';
import { SharedEstimatesFeatureModule } from '../../../shared-estimates-feature.module';
import { Estimate } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { ItemExplorerComponent } from '../../item-explorer/item-explorer.component';
import { TotalsPageItem } from '../../../data/totalspageitem';
import { UnitRepository, UnitService, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
import {
  LabEqDataLoader,
  ChooseCrewComponent,
  SharedLabEqDbFeatureModule,
} from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import {
  LaborEquipDatabasesConfig,
  SharedLabEqDbDataAccessModule,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  LabEqDbsFacadeStub,
  DatabaseServiceStub,
  LabEqTradeServiceStub,
  CrewServiceStub,
  RateTableServiceStub,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { UiCommonModule, UserAppSettingManager, ChooseBoxComponent } from '@hcworkspace/ecui/ui-common';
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
import { FormulaEngineServiceStub } from '@hcworkspace/ecui/shared/formula-engine/data-access-testing';
import { FormulaRepositoryStub } from '@hcworkspace/ecui/shared/formulas/data-access-testing';
import { FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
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
import { importEstimateLoadData } from './estimate-data-importer-exporter.test-utils';
import { EstimateLoadData } from './estimate-load-data.test-utils';
import { unitOfMeasureAndMetadata } from './default-units.test-utils';

export async function setupEstimateComponentMocksBeforeEachAsync() {
  const unitServiceMock = { getUnitsMetaData: jest.fn() } as jest.Mocked<UnitService>;
  unitServiceMock.getUnitsMetaData.mockReturnValue(of(unitOfMeasureAndMetadata));

  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({});
    },
    get flagsLoaded$() {
      return of(true);
    },
    getFlagStatus: jest.fn().mockReturnValue(signal(false)),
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
    getFormulas() {
      return of([]);
    },
    getAssemblyFormulaById() {
      return of(undefined);
    },
    getAssemblyMemberFormulaById() {
      return of(undefined);
    },
    reset() {},
  };

  const linkedMeasurementsServiceStub = <LinkedMeasurementsService>{
    getUpdatedValuesFromOneChangedMeasurement(estimateItems: Map<string, EstimateItem>, measurement: Measurement) {
      return of({ itemsWithOutOfSyncMeasurements: [] });
    },
  };

  const messageSubject = new Subject<MultiWindowMessage>();

  const multiWindowManager = {
    multiWindowMessage$: messageSubject.asObservable(),
    registerAsListener: jest.fn(),
    isAnyChildRegistered: jest.fn(),
    sendMessageToChild: jest.fn(),
    promoteToParent: jest.fn(),
    unregister: jest.fn(),
  };

  let takeoffCalculatorService: TakeoffCalculatorService;
  takeoffCalculatorService = MockService(TakeoffCalculatorService);
  takeoffCalculatorService.changes$ = EMPTY;

  let store = {};
  const mockLocalStorage = {
    getItem: (key: string): string => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = `${value}`;
    },
    removeItem: (key: string) => delete store[key],
    clear: () => {
      store = {};
    },
  } as unknown as Storage;

  jest.spyOn(window, 'localStorage', 'get').mockReturnValue(mockLocalStorage);
  jest.spyOn(window, 'sessionStorage', 'get').mockReturnValue(mockLocalStorage);

  await TestBed.configureTestingModule({
    imports: [
      SharedEstimatesFeatureModule,
      FormsModule,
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
      {
        provide: CostLibraryAssemblyService,
        useFactory: () => ({ getAssemblies: () => of([]), deleteImage: () => of(false) }),
      },
      { provide: CosttypeService, useFactory: () => ({ getAllCostTypes: () => of([]) }) },
      KeyQuantityTypeServiceStub.provide(),
      EstimatesFacadeStub.provide(),
      EstimateItemHistoryServiceStub.provide(),
      {
        provide: EstimateItemService,
        useFactory: () => ({ getByEstimateId: () => of([]), addEstimateItems: () => of([]) }),
      },
      {
        provide: EstimateTotalsService,
        useFactory: () => ({
          getEstimateTotalsByEstimateId: () => of([]),
          createEstimateTotals: () => of(undefined),
          deleteEstimateTotalsById: () => of(true),
          updateEstimateTotalsById: () => of(true),
          batchUpdateTotalsPageItems: (items: unknown[]) => of(items?.length ?? 0),
          batchAddTotalsPageItems: (items: unknown[]) => of(items?.length ?? 0),
          batchDeleteTotalsPageItemsByIds: (ids: string[]) => of(ids?.length ?? 0),
        }),
      },
      { provide: FormulaService, useValue: {} },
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

export function loadEstimateFixture(estimateId: string, scenarioPath: string, component: EstimateComponent): void {
  const data = importEstimateLoadDataFromFile(scenarioPath);

  // Wire up service mocks from the loaded fixture data
  const costTypeService = TestBed.inject(CosttypeService);
  jest.spyOn(costTypeService, 'getAllCostTypes').mockReturnValue(of(data.costTypes));

  const keyQuantityTypeService = TestBed.inject(KeyQuantityTypeService);
  jest.spyOn(keyQuantityTypeService, 'getAllKeyQuantityTypes').mockReturnValue(of(data.keyQuantityTypes));

  const wbsTypeService = TestBed.inject(WbsTypeService);
  jest.spyOn(wbsTypeService, 'getWbsTypes').mockReturnValue(of(data.wbsTypeDtos));

  const wbsItemService = TestBed.inject(WbsService);
  jest.spyOn(wbsItemService, 'getWbsItems').mockReturnValue(of(data.wbsItemDtos));
  jest.spyOn(wbsItemService, 'getAllWbsEstimateIntersects').mockReturnValue(of(data.wbsEstimateIntersects));

  const estimateItemService = TestBed.inject(EstimateItemService);
  jest.spyOn(estimateItemService, 'getByEstimateId').mockReturnValue(of(data.estimateItems));

  const estimateTotalsService = TestBed.inject(EstimateTotalsService);
  jest.spyOn(estimateTotalsService, 'getEstimateTotalsByEstimateId').mockReturnValue(of(data.estimateTotals));

  const labEqDataLoader = TestBed.inject(LabEqDataLoader);
  jest.spyOn(labEqDataLoader, 'loadAll').mockReturnValue(of(data.labEqAllData));

  // Set the estimate instance with the ID present in the fixture
  component.estimate = new Estimate(estimateId, estimateId);
  component.spreadsheet.initializeGrid();

  component.loadEstimateData(estimateId);

  tick(); // flush the forkJoin (all stubs return synchronous of(...))
  tick(1000); // flush the setTimeout inside loadEstimateData's subscribe callback
}

function importEstimateLoadDataFromFile(scenarioName: string): EstimateLoadData {
  const jsonText = JSON.stringify(require(`./${scenarioName}.json`));
  return importEstimateLoadData(jsonText);
}
