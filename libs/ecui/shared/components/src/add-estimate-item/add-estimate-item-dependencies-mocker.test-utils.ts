import { ComponentFixture, TestBed, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of, throwError } from 'rxjs';
import { cloneDeep } from 'lodash';

import { AddEstimateItemComponent } from './add-estimate-item.component';
import { EstimateClItemRowComponent } from './estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from './estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';
import { AttributeComponent } from './attributes/attribute/attribute.component';
import {
  AssemblyDto,
  CostLibraryDto,
  CostLibraryItemService,
  CostLibraryService,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import {
  WbsItemDto,
  WbsService,
  WbsTypeDto,
  WbsTypeService,
  WorkBreakdownStructuresConfig,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  BsComponentModalComponent,
  BsConfirmModalComponent,
  StateService,
  UiCommonModule,
  UserAppSettingManager,
} from '@hcworkspace/ecui/ui-common';
import { UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

/**
 * Shape of the JSON input fixtures under ./scenarios used by the AddEstimateItemComponent
 * workflow integration tests. Everything is plain-JSON DTO data; the loader wires it into
 * the mocked services and lets the component build its own view models from it.
 */
export interface AddEstimateItemFixtureData {
  userSettings: UserDataModelValue;
  costLibraries: CostLibraryDto[];
  itemsByLibraryId: { [libraryId: string]: ItemDto[] };
  assembliesByLibraryId: { [libraryId: string]: AssemblyDto[] };
  wbsTypeDtos: WbsTypeDto[];
  wbsItemDtos: WbsItemDto[];
  costTypes: CostTypeDto[];
  units: UnitWithCode[];
}

export interface AddEstimateItemFixtureContext {
  fixture: ComponentFixture<AddEstimateItemComponent>;
  component: AddEstimateItemComponent;
  data: AddEstimateItemFixtureData;
}

export interface LoadFixtureOptions {
  /** Make ngOnInit's initial forkJoin error, to exercise the load-failure / empty-state branch. */
  failInitialLoad?: boolean;
  /** Return empty user settings, to exercise the default-library / cost-center fallback. */
  emptyUserSettings?: boolean;
}

/**
 * Configures the TestBed for the AddEstimateItemComponent workflow integration tests.
 * All data-providing services are stubbed with empty synchronous defaults; call
 * loadAddEstimateItemFixture() inside the test (fakeAsync) to wire fixture data into them.
 *
 * The WBS services (WbsTypeService/WbsService/WbsLoadSaveService) are intentionally real:
 * loadAddEstimateItemFixture() feeds them DTOs so genuine WbsHierarchy/WbsItem view models
 * get built from plain JSON, exactly like the estimate-calculations reference suite does.
 */
export async function setupAddEstimateItemMocksBeforeEachAsync() {
  jest.restoreAllMocks();

  const costLibraryServiceStub = <any>{
    getCostLibrariesWithCostCenters() {
      return of([]);
    },
    getCostLibraryAssemblies() {
      return of([]);
    },
  };

  const costLibraryItemServiceStub = <any>{
    getItemsByLibraryId() {
      return of([]);
    },
  };

  const costTypeServiceStub = <any>{
    getAllCostTypes() {
      return of([]);
    },
  };

  const userAppSettingManagerStub = <any>{
    getSettings() {
      return of({});
    },
    getSettingByKeys() {
      return of();
    },
    setSettingByKeys: jest.fn(),
  };

  const unitRepositoryStub = <any>{
    getUnits() {
      return of([]);
    },
    getRepositoryByKey: () => undefined,
  };

  const stateServiceStub = <any>{
    get userSettings$() {
      return of({ value: { addItemsToEstimateBrowser: undefined } });
    },
    saveUserSettings: () => {},
    updateUserSettings: () => {},
  };

  const routerStub = <any>{
    navigate() {},
  };

  await TestBed.configureTestingModule({
    imports: [
      FormsModule,
      HttpClientModule,
      UiCommonModule,
      ScrollingModule,
      StoreModule.forRoot({}),
      TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        },
      }),
      RouterTestingModule,
    ],
    declarations: [
      AddEstimateItemComponent,
      EstimateClItemRowComponent,
      TakeoffItemsComponent,
      AttributeComponent,
      EstimateWbsItemRowComponent,
      EstimateWbsItemContainerComponent,
    ],
    providers: [
      { provide: Store },
      { provide: CostLibraryService, useFactory: () => costLibraryServiceStub },
      { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
      { provide: CosttypeService, useFactory: () => costTypeServiceStub },
      { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      { provide: UnitRepository, useFactory: () => unitRepositoryStub },
      { provide: StateService, useFactory: () => stateServiceStub },
      { provide: Router, useFactory: () => routerStub },
      // the real WbsLoadSaveService/WbsTypeService/WbsService only need this config to construct
      { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: '' } },
      provideZoneChangeDetection(),
    ],
  }).compileComponents();
}

/**
 * Loads a JSON scenario fixture (e.g. 'scenarios/browser1'), wires its data into the stubbed
 * services, then creates the component and drives it through initialization. Must be called
 * inside fakeAsync() - all stub observables are synchronous, so init completes within tick().
 *
 * Creating the dialog component and running its first change detection here IS the "dialog
 * showing up": the production callers just render this component inside a
 * BsComponentModalComponent whose show() is pure CSS/jQuery with no Angular lifecycle effect.
 */
export function loadAddEstimateItemFixture(
  scenarioPath: string,
  estimateId: string,
  configureBeforeInit?: (component: AddEstimateItemComponent) => void,
  options: LoadFixtureOptions = {}
): AddEstimateItemFixtureContext {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const data = require(`./${scenarioPath}.json`) as AddEstimateItemFixtureData;

  mockBrowserEnvironment();

  // clone everything handed to the component: require() caches the JSON module and the
  // component mutates the DTOs it receives (cleanupItemDto, buildWbsHierarchiesFromDtos, ...)
  const costLibraryService = TestBed.inject(CostLibraryService);
  jest
    .spyOn(costLibraryService, 'getCostLibrariesWithCostCenters')
    .mockReturnValue(
      // failInitialLoad makes ngOnInit's forkJoin error, exercising the load-failure branch
      options.failInitialLoad ? throwError(() => new Error('cost library load failed')) : of(cloneDeep(data.costLibraries ?? []))
    );
  jest
    .spyOn(costLibraryService, 'getCostLibraryAssemblies')
    .mockImplementation((libraryId: string) =>
      of(cloneDeep(data.assembliesByLibraryId?.[stripCostCenterSuffix(libraryId)] ?? []))
    );

  const costLibraryItemService = TestBed.inject(CostLibraryItemService);
  jest
    .spyOn(costLibraryItemService, 'getItemsByLibraryId')
    .mockImplementation((libraryId: string) =>
      of(cloneDeep(data.itemsByLibraryId?.[stripCostCenterSuffix(libraryId)] ?? []))
    );

  const costTypeService = TestBed.inject(CosttypeService);
  jest.spyOn(costTypeService, 'getAllCostTypes').mockReturnValue(of(cloneDeep(data.costTypes ?? [])));

  // the real WbsLoadSaveService builds WbsHierarchy/WbsType/WbsItem view models from these DTOs
  const wbsTypeService = TestBed.inject(WbsTypeService);
  jest.spyOn(wbsTypeService, 'getWbsTypes').mockReturnValue(of(cloneDeep(data.wbsTypeDtos ?? [])));

  const wbsService = TestBed.inject(WbsService);
  jest.spyOn(wbsService, 'getWbsItems').mockReturnValue(of(cloneDeep(data.wbsItemDtos ?? [])));

  const userAppSettingManager = TestBed.inject(UserAppSettingManager);
  jest
    .spyOn(userAppSettingManager, 'getSettings')
    .mockReturnValue(of(options.emptyUserSettings ? {} : cloneDeep(data.userSettings ?? {})));

  const unitRepository = TestBed.inject(UnitRepository);
  jest.spyOn(unitRepository, 'getUnits').mockReturnValue(of(cloneDeep(data.units ?? [])));

  // created only after all spies are wired: the constructor already subscribes to getUnits()
  // and ngOnInit's forkJoin fires on the first detectChanges()
  const fixture = TestBed.createComponent(AddEstimateItemComponent);
  const component = fixture.componentInstance;
  component.estimateId = estimateId;

  if (configureBeforeInit) {
    configureBeforeInit(component);
  }

  // ngOnInit's forkJoin and all subsequent loads resolve synchronously (every stub returns of(...)),
  // so the dialog is fully initialized when detectChanges() returns. The single tick() only flushes
  // the 0ms focus timer that ngAfterViewChecked schedules through FocusHelper - fakeAsync would
  // otherwise fail the test with "1 timer(s) still in the queue".
  fixture.detectChanges();
  tick();

  return { fixture, component, data };
}

/**
 * Cost library ids arrive as "libraryId@costCenterId" composites from the library dropdown
 * (see CostLibraryAndCenterIds in add-estimate-item.component.ts); the fixture maps are keyed
 * by plain library id.
 */
function stripCostCenterSuffix(libraryIdWithCostCenter: string): string {
  return (libraryIdWithCostCenter ?? '').split('@')[0];
}

function mockBrowserEnvironment() {
  // the dialog reads DOM/state that jsdom does not provide the way the app shell does
  const element = document.createElement('div');
  element.className = 'show';
  element.scrollIntoView = () => undefined; // FocusHelper scrolls the focused element; jsdom has no scrollIntoView
  jest.spyOn(document, 'getElementById').mockReturnValue(element);

  let store: { [key: string]: string } = {};
  const mockStorage = {
    getItem: (key: string): string => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = `${value}`;
    },
    removeItem: (key: string) => delete store[key],
    clear: () => {
      store = {};
    },
  } as unknown as Storage;

  jest.spyOn(window, 'localStorage', 'get').mockReturnValue(mockStorage);
  jest.spyOn(window, 'sessionStorage', 'get').mockReturnValue(mockStorage);
  localStorage.setItem('selectedFeature', 'estimates');

  // the nested assembly-pick dialog calls show()/hide(), which invoke the bootstrap jQuery
  // modal plugin that is not loaded in jsdom - tests assert on showingPickBrowserDialog instead
  jest.spyOn(BsComponentModalComponent.prototype, 'show').mockImplementation(() => undefined);
  jest.spyOn(BsComponentModalComponent.prototype, 'hide').mockImplementation(() => undefined);

  // the duplicate-item confirm modal (a separate BsConfirmModalComponent) also opens via the jQuery
  // plugin; neutralize it so the duplicate-trigger handler can be tested at the handler level
  jest.spyOn(BsConfirmModalComponent.prototype, 'show').mockImplementation(() => undefined);
  jest.spyOn(BsConfirmModalComponent.prototype, 'hide').mockImplementation(() => undefined);
}
