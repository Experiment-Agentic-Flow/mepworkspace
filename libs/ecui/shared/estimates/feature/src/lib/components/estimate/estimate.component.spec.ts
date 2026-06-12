import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { StoreModule, Store } from '@ngrx/store';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@mescius/wijmo.angular2.grid';
import { WjMenu, WjContextMenu } from '@mescius/wijmo.angular2.input';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { MockComponent, MockService } from 'ng-mocks';
import { PassModel, PassValueModel } from '@hcworkspace/ecui/shared/estimates/model';
import { EstimateComponent, PtbItemNames } from './estimate.component';
import { WbsHierarchy as WbsHierarchyForService, WbsItem as WbsItemForService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import {
  Variable,
  Formula,
  FormulaResult
} from '@hcworkspace/ecui/shared/formulas/model';
import {
  CostLibrariesFacade,
  DuplicateImage,
  AssembliesFacade,
  BrowserListItem,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostCategory } from "@hcworkspace/ecui/shared/cost-types/model";
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ItemDto, CostLibraryItemService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitRepository, UnitsFacade } from '@hcworkspace/ecui/shared/units/data-access';
import {
  EstimateService,
  EstimatesFacade,
  MEPEstimateDto,
  EstimateItemService,
  EstimateItemHistoryService,
  SharedEstimateService,
  EstimateItemsFacade,
  AddEstimateTakeoffItem,
  MEPEstimate,
  MEPEstimateCustomPayload,
  TrackableChangeDto,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { StateService } from '../../application-services/state.service';
import { EstimateInfoComponent } from './estimate-info/estimate-info.component';
import { WbsCreateComponent } from '@hcworkspace/ecui/shared/work-breakdown-structures/feature';
import { EstimateWbsComponent } from './estimate-wbs/estimate-wbs/estimate-wbs.component';
import { MultiWindowMessage, MultiWindowManager, RepositoryById, TrackableChangeAddRecord, TrackableChangeDeleteRecord, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType, ConditionCriteria, DataType, ValueAndUnit } from '@hcworkspace/ecui/utils-common-model';
import { ProjectViewService } from '@hcworkspace/ecui/shared/projects/data-access';
import {
  WbsHierarchy as WbsHierarchyVM,
  WbsLoadSaveServiceStub,
  WbsLoadSaveService
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { MoreKeys, SnackbarEntryMessageType, SnackbarService, TestHelper, ViewRecGroupType } from '@hcworkspace/ecui/ui-common';
import { FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { AssemblyFormulaRepository } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { UnitDto, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';
import { CostType, EstimateChangeNotifier, EstimateInfo, EstimateItemGroupRow, ItemExplorerComponent, ModalAdapterIds, SharedEstimatesFeatureModule, TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import {
  Estimate,
  EstimateItem,
  CostItem,
  EstimateItemParentFooter,
} from '../../..';
import { TotalsPageItem, TotalsPageItemType, MarkupCalcType } from '../../data/totalspageitem';
import { TotalsPageRowItem, TotalsPageRowItemType } from '../../data/totals-page-row-item';
import { EstimateFieldsLoader } from '../../data/EstimateFieldsLoader';
import {
  UiCommonModule,
  ViewInfoKeys,
  ViewInfoType,
  ViewRow,
  ViewSortInfo,
  ViewState,
  EditingViewSortInfo,
  FindCommandNames,
  ViewInfo,
  ViewColumnInfo,
  ChooseBoxComponent,
  KeyboardEventKey,
  UserAppSettingManager,
  ViewConditionInfo,
} from '@hcworkspace/ecui/ui-common';

import {
  ItemFormItemRowComponent,
  ItemFormCostRowComponent,
  ItemFormGrandRowComponent,
  AddEstimateItemComponent
} from '@hcworkspace/ecui/shared/components';
import { By } from '@angular/platform-browser';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchy } from '../../data/WbsHierarchy';
import { WbsType } from '../../data/WbsType';
import { WbsItem } from '../../data/WbsItem';

import { estWbsAlterTests } from './est-wbs-alt.spec';
import { CostLibraryAssemblyServiceStub } from '@hcworkspace/ecui/shared/cost-library/data-access-testing';
import { CostLibrariesFacadeStub } from '@hcworkspace/ecui/shared/cost-library/data-access-testing';
import { CostTypeServiceStub } from '@hcworkspace/ecui/shared/cost-types/data-access-testing';
import { KeyQuantityTypeServiceStub } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access-testing';
import { EstimatesFacadeStub } from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
import { EstimateItemServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-items.service.spec';
import { EstimateItemHistoryServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimate-item-history.service.spec';
import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';
import { FormulaEngineServiceStub } from '@hcworkspace/ecui/shared/formula-engine/data-access-testing';
import { FormulaServiceStub } from '@hcworkspace/ecui/shared/formulas/data-access-testing';
import { FormulaRepositoryStub } from '@hcworkspace/ecui/shared/formulas/data-access-testing';
import { UnitServiceStub } from '@hcworkspace/ecui/shared/units/data-access-testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import {
  TakeoffCalculatorComponent,
  TakeoffCalculatorResult,
  TakeoffCalculatorService,
  TakeoffCalculatorState,
  TakeoffCalculatorMessageKey
} from '@hcworkspace/ecui/shared/takeoff-calculator/feature';
import { StateService as EcuiUiCommonStateService } from '@hcworkspace/ecui/ui-common';
import { ChooseCrewComponent, SharedLabEqDbFeatureModule } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';
import { LaborEquipDatabasesConfig, SharedLabEqDbDataAccessModule } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbsFacadeStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { EffectsModule } from '@ngrx/effects';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { DatabaseServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { LabEqTradeServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { CrewServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { RateTableServiceStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { Pass } from '../../data/pass';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { EstimateItemCommandNames, SpreadsheetComponent, SpreadsheetRowCellCommandNames, TwineSpreadsheetModule } from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { GridOptions, RowHeight } from '@hcworkspace/ecui/ui-common-model';
import { LinkedMeasurementsService } from './services/update-from-linked-measurements/linked-measurements.service';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';

const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

function createUnitDto(code: string, name: string, unitTypeId?: string) {
  const dto = new UnitDto();
  dto.code = code;
  dto.name = name;
  dto.unitTypeId = unitTypeId;
  return dto;
}

function addPassWithAnnotationId(item: EstimateItem, annotationId: string): void {
  // Create pass value with annotation link
  const passValue: PassValueModel = {
    annotationId: annotationId,
    valueName: 'test',
    drawingId: 'drawing1'
  };

  // Create pass model with the value containing the annotation ID
  const pass: PassModel = {
    passNumber: 1,
    formulaId: '',
    type: 'test',
    remark: '',
    values: [passValue],
    result: passValue
  };

  // Set pass for item with annotation ID
  (item as any).passesByNumber = { '1': pass };
}

const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
  [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
  [unitTypeDto],
  'Number'
);

let messageSubject : Subject<MultiWindowMessage>;

export async function estCompBeforeEachAsync() {
  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({ Twine_LaborRateTables: true });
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
  const unitRepositoryStub = <any>{
    // loadFromUnitsAndTypes: () => {
    //   return new RepositoryByKey<UnitWithCode>("code");
    // },
    getRepositoryByKey: () => {
      return repositoryByKeyForUnits;
    },
    getUnits: () => {
      return of([]);
    },
    getBaseLengthUnit: () => {
      return "ft";
    },
    getBaseAreaUnit: () => {
      return "sqft";
    },
    doUnitConversion: (num: number, unit1: string, unit2: string, ) => {
      return num * 2;
    }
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
    unlinkTakeoffs: (unlinkTakeoffIds) => {}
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

    setSettingByKeys(value, key) {
    },
  }

  const assembliesFacadeStub = <any>{
    get allAssemblies$() {
      return of([]);
    },
    get error$() {
      return of("error");
    },
    loadAllAssemblies: (value: any) => { },
    clearAssemblyError() { }
  };

  const assemblyFormulaRepositoryStub = <any>{
    getFormulas() {
      return of([])
    },
    getAssemblyFormulaById() {
      return of(undefined)
    },
    getAssemblyMemberFormulaById() {
      return of(undefined)
    },
    reset() {},
  };

  const linkedMeasurementsServiceStub = <LinkedMeasurementsService> {
    getUpdatedValuesFromOneChangedMeasurement(estimateItems: Map<string, EstimateItem>, measurement: Measurement) {
      return of({ itemsWithOutOfSyncMeasurements: []});
    }
  }

  messageSubject = new Subject<MultiWindowMessage>();

  const multiWindowManager = {
    multiWindowMessage$: messageSubject.asObservable(),
    registerAsListener: jest.fn(),
    isAnyChildRegistered: jest.fn(),
    sendMessageToChild: jest.fn(),
    promoteToParent: jest.fn(),
    unregister: jest.fn()
  };

  let takeoffCalculatorService: TakeoffCalculatorService;
  takeoffCalculatorService = MockService(TakeoffCalculatorService);
  takeoffCalculatorService.changes$ = EMPTY;

  let store = {};

  const mockLocalStorage = {
    getItem: (key: string): string => {
      return key in store ? store[key] : null;
    },
    setItem: (key: string, value: string) => {
      store[key] = `${value}`;
    },
    removeItem: (key: string) => delete store[key],
    clear: () => {
      store = {};
    }
  } as unknown as Storage; // Avoid mocking unused methods

  jest.spyOn(window, 'localStorage', 'get').mockReturnValue(mockLocalStorage);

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
        }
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
      SpreadsheetComponent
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
      { provide: UnitRepository, useFactory: () => unitRepositoryStub },
      { provide: EstimateItemsFacade, useFactory: () => estimateItemFacadeStub },
      { provide: TakeoffCalculatorService, useFactory: () => takeoffCalculatorService },
      { provide: MultiWindowManager, useValue: multiWindowManager },
      { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
      { provide: CostLibraryItemService, useFactory: () => costLibraryItemServiceStub },
      { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
      { provide: AssembliesFacade, useFactory: () => assembliesFacadeStub },
      { provide: LinkedMeasurementsService, useFactory: () => linkedMeasurementsServiceStub },
      //{ provide: LabEqDbsFacade, useFactory: () => labEqDbsFacadeStub },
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
      WbsLoadSaveServiceStub.provide(),
      UnitServiceStub.provide(),
      DatabaseServiceStub.provide(),
      LabEqTradeServiceStub.provide(),
      CrewServiceStub.provide(),
      RateTableServiceStub.provide(),
      provideZoneChangeDetection()
    ],
  }).compileComponents();
}

export function setupGrid(component: EstimateComponent) {
  const estimate = new MEPEstimateDto();
  estimate.id = '1';
  estimate.name = 'test';
  estimate.projectId = '1';
  estimate.createdDate = new Date();

  const esSvc = TestBed.inject(EstimateService);
  jest.spyOn(esSvc, 'getById').mockReturnValue(of(estimate) as any);
  let result: EstimateItem[] = [];
  result = new Array<EstimateItem>();
  const eiSvc = TestBed.inject(EstimateItemService);
  jest.spyOn(eiSvc, 'getByEstimateId').mockReturnValue(of(result) as any);

  // REQUIRED or VS will have null grid wrapper
  component.spreadsheet.initializeGrid();

  component.loadEstimateData(estimate.id, estimate.projectId);
}

function setupRows(numRows: number, component: EstimateComponent) : EstimateItem[] {
  const estimateItems: EstimateItem[] = [];

  for (let i = 1; i <= numRows; i++) {
    const ei = new EstimateItem(component.estimate, 'ei' + i);
    ei.description = 'Item ' + i;
    estimateItems.push(ei);
  }

  // Add rows
  component.transition.addEstimateItems(component.estimate, estimateItems);
  component.transition.refreshGridAfterAddingItems(estimateItems[0].id);

  return estimateItems;
}

describe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;
  let getActiveViewRecSpy: jest.SpyInstance;
  const estimate = new Estimate('eid', 'estimate name');

  const takeoffCalculatorComponent = { takeoffCalculator: jest.fn() } as any;

  beforeEach(async() => {
    await estCompBeforeEachAsync();
  });

  beforeEach(() => {
    EstimateFieldsLoader.translation = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;

    // TODO: Refactor these
    const estimateItem = new EstimateItem(estimate, '1');
    estimate.units = repositoryByKeyForUnits;
    estimate.estimateItems.add(estimateItem);
    const costType = new CostType(estimate, 'ctLaborId', 'Labor', 'Labor', CostCategory.Labor);
    estimate.costTypes.add(costType);
    estimateItem.createCostItem(costType);

    const viewState = TestBed.inject(ViewState);
    getActiveViewRecSpy = jest.spyOn(viewState, 'getActiveViewRec');
    getActiveViewRecSpy.mockReturnValue(estimateItem as EstimateItem);

    // Prevent Wijmo FlexGrid.scrollIntoView from failing in JSDOM (clientHeight is undefined)
    jest.spyOn(WjFlexGrid.prototype as any, 'scrollIntoView').mockImplementation(() => false);

    // Prevent ChooseCrewComponent.getSessionDataAndLoadDialog from failing with JSON.parse error
    jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

    // But not this, which is required
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
      expect(component.editEstimateDialogStyle).toBeTruthy();
      expect(component.chooseModalStyle).toBeTruthy();
      component.onFocus(undefined);
    });
  });

  describe('initialization', () => {
    describe('multiWindowMessage$', () => {
      it('should handle AddNewEstimateItem event', () => {
        // Setup
        const itemsService = TestBed.inject(CostLibraryItemService);
        const itemServiceSpy = jest.spyOn(itemsService, 'getItemsByIds').mockReturnValue(of([]));

        const message = {
          event: 'AddNewEstimateItem',
          data: {
            costLibraryItemId: 'item1',
            costCenterId: 'center1',
            costLibraryId: 'library1'
          }
        } as MultiWindowMessage;

        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        expect(itemServiceSpy).toHaveBeenCalledWith(['item1']);
      });

      it('should handle graphicalTakeoffInitialized event', () => {
        // Setup
        const multiWindowManager = TestBed.inject(MultiWindowManager);

        // Mock getActiveRow to return undefined so the !row branch fires in spreadSheetSelectedItemChanged,
        // which calls setTakeoffCalculatorEstimateItem(undefined) → sendMessageToChild('selectedItem', ...)
        const getActiveRowSpy = jest.spyOn(component.viewState, 'getActiveRow').mockReturnValue(undefined);
        jest.spyOn(component, 'viewTypeIsEstimateItem', 'get').mockReturnValue(true);

        const message = {
          event: 'graphicalTakeoffInitialized',
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Assert
        expect(getActiveRowSpy).toHaveBeenCalled();
        const expectedMessage = { estimateId: '', type: 'estimateItem', item: undefined };
        expect(multiWindowManager.sendMessageToChild).toHaveBeenCalledWith('selectedItem', expectedMessage);
      });

      it('should handle graphicalTakeoffAnnotationChanged event', () => {
        const spy = jest.spyOn(component.takeoffQuantityChange, 'updateEstimateItemsFromAnnotationChange').mockImplementation(() => {});

        // Setup
        const message = {
          event: 'graphicalTakeoffAnnotationChanged',
          data: {
            id: 'annotation1',
            count: new ValueAndUnit(0, 'each'),
            length: new ValueAndUnit(0, 'ft'),
            area: new ValueAndUnit(0, 'sqft')
          }
        } as MultiWindowMessage;

        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Assert
        expect(spy).toHaveBeenCalled();
      });

      it('should select items linked to the annotation ID', () => {
        // Set up the component to have an estimate with items
        setupGrid(component);
        setupRows(3, component);

        // Create mock items with linked annotation IDs
        const item1 = new EstimateItem(component.estimate, 'ei1');
        const item2 = new EstimateItem(component.estimate, 'ei2');
        const item3 = new EstimateItem(component.estimate, 'ei3');

        // Create pass values with annotation links for only item 1 and 3
        addPassWithAnnotationId(item1, 'annotation123');
        addPassWithAnnotationId(item3, 'annotation123');

        // Setup row indices
        jest.spyOn(component.viewState, 'getRowCount').mockReturnValue(3);
        jest.spyOn(component.viewState, 'getRowAtIndex').mockImplementation((index) => {
          const items = [item1, item2, item3];
          return new ViewRow(items[index]);
        });

        // Spy on selection methods
        const selectionSpy = jest.spyOn(component.viewState, 'setSelectionToRowsByIndexes');

        // Trigger the method via multiWindowMessage
        const message = {
          event: 'showLinkedItems',
          data: { annotationId: 'annotation123' }
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Verify the correct selections were made
        expect(selectionSpy).toHaveBeenCalledWith([0, 2]);
      });

      it('should not select items when no items are linked', () => {
        // Set up the component to have an estimate with items
        setupGrid(component);
        setupRows(3, component);

        // Create test items without links to the specific annotation ID
        const item1 = new EstimateItem(component.estimate, 'ei1');
        const item2 = new EstimateItem(component.estimate, 'ei2');
        const item3 = new EstimateItem(component.estimate, 'ei3');

        // Create pass values with different annotation Id
        addPassWithAnnotationId(item1, 'annotationDifferentId');

        // Setup row indices
        jest.spyOn(component.viewState, 'getRowCount').mockReturnValue(3);
        jest.spyOn(component.viewState, 'getRowAtIndex').mockImplementation((index) => {
          const items = [item1, item2, item3];
          return new ViewRow(items[index]);
        });

        // Spy on selection methods
        const selectionSpy = jest.spyOn(component.viewState, 'setSelectionToRowsByIndexes');

        // Trigger the method via multiWindowMessage
        const message = {
          event: 'showLinkedItems',
          data: { annotationId: 'annotation123' }
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Verify no selections were made
        expect(selectionSpy).not.toHaveBeenCalled();
      });

      it('should not select items when not in estimate item view', () => {
        // Set up the component to have an estimate with items
        setupGrid(component);
        setupRows(3, component);

        const item1 = new EstimateItem(component.estimate, 'ei1');
        addPassWithAnnotationId(item1, 'annotation123');

        // Setup row indices
        jest.spyOn(component.viewState, 'getRowCount').mockReturnValue(3);

        // Spy on selection methods
        const selectionSpy = jest.spyOn(component.viewState, 'setSelectionToRowsByIndexes');

        // Trigger the method via multiWindowMessage
        const message = {
          event: 'showLinkedItems',
          data: { annotationId: 'annotation123' }
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Verify no selections were made since we're not in estimate item view
        expect(selectionSpy).not.toHaveBeenCalled();
      });

      it('should send not no items are linked message', () => {
        // Set up the component to have an estimate with items
        setupGrid(component);
        setupRows(3, component);

        // Create items with no links to the requested annotation (different annotation ID)
        const item1 = new EstimateItem(component.estimate, 'ei1');
        addPassWithAnnotationId(item1, 'different-annotation-id');
        component.estimate.estimateItems.add(item1);

        // Mock the estimate item view mode
        jest.spyOn(component, 'viewTypeIsEstimateItem', 'get').mockReturnValue(true);

        // Set up rows to match the visible items
        jest.spyOn(component.viewState, 'getRowCount').mockReturnValue(3);
        jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(new ViewRow({}));

        // Spy on multiWindowManager
        const multiWindowManager = TestBed.inject(MultiWindowManager);

        // Trigger the method via multiWindowMessage for an annotation ID that doesn't match
        const message = {
          event: 'showLinkedItems',
          data: { annotationId: 'annotation123' }
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Verify the correct message was sent
        expect(multiWindowManager.sendMessageToChild).toHaveBeenCalledWith(
          'showLinkedItemsMessage',
          { messageKey: 'annotationNotLinked' }
        );
      });

      it('should send no linked items message', () => {
        // Set up the component to have an estimate with items
        setupGrid(component);
        setupRows(3, component);

        // Mock the estimate item view mode
        jest.spyOn(component, 'viewTypeIsEstimateItem', 'get').mockReturnValue(true);

        // Create a linked item in the estimate that won't be visible in the grid
        const linkedItem = new EstimateItem(component.estimate, 'linkedItemHidden');
        addPassWithAnnotationId(linkedItem, 'annotation123');
        component.estimate.estimateItems.add(linkedItem);

        // Mock to ensure the item exists in estimate but not in view
        // Setup empty visible rows but have items in the estimate
        jest.spyOn(component.viewState, 'getRowCount').mockReturnValue(0);

        // Spy on multiWindowManager
        const multiWindowManager = TestBed.inject(MultiWindowManager);

        // Trigger the method via multiWindowMessage
        const message = {
          event: 'showLinkedItems',
          data: { annotationId: 'annotation123' }
        } as MultiWindowMessage;
        messageSubject.next(message);

        // Act
        component.ngOnInit();
        fixture.detectChanges();

        // Verify the correct message was sent
        expect(multiWindowManager.sendMessageToChild).toHaveBeenCalledWith(
          'showLinkedItemsMessage',
          { messageKey: 'noLinkedItemsInView' }
        );
      });
    });

    it('should request estimate data on init', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1/estimates/2');
      const estimate = new MEPEstimateDto();
      estimate.id = '2';
      estimate.projectId = '1';
      estimate.name = 'estimate';
      estimate.createdDate = new Date();
      const estimateService = TestBed.inject(EstimateService);
      const getByIdSpy = jest.spyOn(estimateService, 'getById').mockReturnValue(of(estimate) as any);
      const multiWindowManager = TestBed.inject(MultiWindowManager) as any;
      (multiWindowManager.registerAsListener as jest.Mock).mockClear();
      const viewState = TestBed.inject(ViewState);
      const clearGridRowsSpy = jest.spyOn(viewState, 'clearGridRows').mockImplementation(() => {});
      const resetSpy = jest.spyOn(component, 'resetForEstimate').mockImplementation(() => {});

      component.ngOnInit();

      expect(getByIdSpy).toHaveBeenCalledWith('2');
      expect(multiWindowManager.registerAsListener).toHaveBeenCalledWith('2');
      expect(clearGridRowsSpy).toHaveBeenCalled();
      expect(resetSpy).toHaveBeenCalled();
      expect((component as any).deleted).toBe(false);
      expect(component.estimatesUrl).toBe('/projects/1/estimates');
    });

    it('should not request estimate data on init when estimate is deleted', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1/estimates/2');
      const estimateService = TestBed.inject(EstimateService);
      const getByIdSpy = jest.spyOn(estimateService, 'getById').mockReturnValue(of(undefined) as any);

      component.ngOnInit();

      expect(getByIdSpy).toHaveBeenCalledWith('2');
      expect((component as any).deleted).toBe(true);
    });

    it('should not call clearCreateWbsItemsFailed when no estimate is loaded', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'clearCreateWbsItemsFailed');
      const failure: {wbsItems: WbsItemForService[], error: HttpErrorResponse } = { wbsItems: [], error: { error: { status: 404}} as HttpErrorResponse }
      jest.spyOn(wbsLoadSaveStub, 'wbsItemsCreateFailed$', 'get').mockReturnValue(of(failure) as any);
      let comp = TestBed.createComponent(EstimateComponent);
      expect(spy).toHaveBeenCalledTimes(0); // no estimate
    });

    it('should not call clearCreateWbsHierarchiesFailed when no estimate is loaded', () => {
      const wbsLoadSaveStub = TestBed.inject(WbsLoadSaveService);
      const spy = jest.spyOn(wbsLoadSaveStub, 'clearCreateWbsHierarchiesFailed');
      const failure: {wbsHierarchies: WbsHierarchyForService[], error: HttpErrorResponse} = { wbsHierarchies: [], error: { error: { status: 404}} as HttpErrorResponse };
      jest.spyOn(wbsLoadSaveStub, 'wbsHierarchiesCreateFailed$', 'get').mockReturnValue(of(failure) as any);
      let comp = TestBed.createComponent(EstimateComponent);
      expect(spy).toHaveBeenCalledTimes(0); // no estimate
    });

  });

  describe('showServiceFailureSnackBar', () => {
    it('should display formatted error message in snackbar when service failure occurs', () => {
      const spy = jest.spyOn(component, 'showSnackbar');
      const translation = { translate: (key: string, params?: any) => key } as TranslocoService;
      const httpErrorResponse = { status: 404 } as HttpErrorResponse;
      component.showServiceFailureSnackBar(translation, "key", { count: 0}, httpErrorResponse);
      expect(spy).toHaveBeenCalledWith("errorMessageForServiceFailures.key : httpStatus.404", SnackbarEntryMessageType.Error);
    });
  });

  describe('combinedTotalItemChildrenCheck', () => {
    it('should return combinedTotalItemChildrenCheck appropriately', () => {
      setupGrid(component);
      setupRows(3, component);

      let viewRow = component.viewState.getRowAtIndex(0);
      const estimateItemCombineLikeItems = new EstimateItemGroupRow("1", "2", ViewRecGroupType.CombinedTotal);
      viewRow.dataItem = estimateItemCombineLikeItems;
      component.viewState.combineLikeItemsIsEnabled = true;

      const item1 = new EstimateItem(component.estimate, 'ei1');
      const item2 = new EstimateItem(component.estimate, 'ei2');
      const item3 = new EstimateItem(component.estimate, 'ei3');

      estimateItemCombineLikeItems.childItems = [item1, item2];
      expect(component.combinedTotalItemChildrenCheck([item2])).toBe(true);
      expect(component.combinedTotalItemChildrenCheck([item3])).toBe(false);
    });
  });

  describe('loadEstimateData', () => {
    it('should load all estimate data including cost types wbs hierarchies and items when called', fakeAsync(() => {
      const ctMat = new CostTypeDto();
      ctMat.name = 'Material';
      ctMat.code = 'Material';
      ctMat.id = '1';

      const ctSvc = TestBed.inject(CosttypeService);
      const getAllCostTypesSpy = jest.spyOn(ctSvc, 'getAllCostTypes').mockReturnValue(of([ctMat]) as any);

      const wbsSrv = TestBed.inject(WbsLoadSaveService);
      const getWbsHierarchiesSpy = jest.spyOn(wbsSrv, 'getWbsHierarchies').mockReturnValue(of([]) as any);

      const mepEstimateDto = new MEPEstimateDto();
      mepEstimateDto.id = '1';
      mepEstimateDto.name = 'test';
      mepEstimateDto.createdDate = new Date();
      mepEstimateDto.modifiedDate = null;
      mepEstimateDto.projectId = '1';

      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 3000;
      payload.jobEstimate.jobUnit = 'm2';
      mepEstimateDto.customPayload = payload.toString();

      const ci1 = new CostItem(mepEstimateDto.id, '1');

      const item = new EstimateItem(mepEstimateDto.id, '1');
      item.costs = {};
      item.costs[ctMat.code] = ci1;

      let result: EstimateItem[] = [];
      result = new Array<EstimateItem>();
      result.push(item);

      const eiSvc = TestBed.inject(EstimateItemService);
      const getByEstimateIdSpy = jest.spyOn(eiSvc, 'getByEstimateId').mockReturnValue(of(result) as any);

      const projectViewSvc = TestBed.inject(ProjectViewService);
      const getProjectViewsSpy = jest.spyOn(projectViewSvc, 'getForProject').mockReturnValue(of([]) as any);

      component.viewState.noWaitForGrid = true;
      (component as any).setEstimateMetadata(mepEstimateDto);

      component.spreadsheet.initializeGrid();
      component.loadEstimateData(mepEstimateDto.id, mepEstimateDto.projectId);
      tick(1000);
      expect(component.viewState.grid.numberOfPaddingRows).toBeGreaterThan(0);
      expect(getAllCostTypesSpy).toHaveBeenCalled();
      expect(getWbsHierarchiesSpy).toHaveBeenCalled();
      expect(getByEstimateIdSpy).toHaveBeenCalled();
      expect(getProjectViewsSpy).toHaveBeenCalledWith(mepEstimateDto.projectId);

      expect(component.spinnerLoading()).toBeFalsy();
      expect(component.estimate).toBeDefined();
      expect(component.estimate.id).toBe(mepEstimateDto.id);
      expect(component.estimate.name).toBe('test');
      expect(component.projectViews).toEqual([]);

      expect(component.estimate.estimateInfo).toBeDefined();
      expect(component.estimate.estimateInfo.sections.jobEstimate.jobUnit).toBe('m2');

      component.estimate.estimateItems.forEach((ei) => {
        ei.getCostItemsAsArray().forEach((ci) => {
          expect(ci.estimateItem).toBe(ei);
        });
      });
    }));
  });

  describe('doProcessAddedEstimateItems', () => {
    it('should process added estimate items and handle image duplication for non-assembly items', () => {
      component.doProcessAddedEstimateItems([]);

      const meDto = new MEPEstimateDto();
      meDto.id = '1';
      meDto.name = 'test';
      meDto.projectId = '1';
      meDto.createdDate = new Date();
      const esSvc = TestBed.inject(EstimateService);
      jest.spyOn(esSvc, 'getById').mockReturnValue(of(meDto) as any);

      const result: any = {};
      const eiSvc = TestBed.inject(EstimateItemService);
      jest.spyOn(eiSvc, 'getByEstimateId').mockReturnValue(of(result) as any);

      (component as any).setEstimateMetadata(meDto);
      component.spreadsheet.initializeGrid();
      component.loadEstimateData('1', meDto.projectId);

      expect(component.viewState.grid.numberOfPaddingRows).toBeGreaterThan(0);

      const estimateItems: EstimateItem[] = [new EstimateItem(component.estimate, 'ei1')];

      component.doProcessAddedEstimateItems(estimateItems);

      // expect(spy).not.toHaveBeenCalled();
      //expect(mepEstimateDto.modifiedDate).toBeDefined();

      estimateItems[0].assemblyHeaderId = '1';
      estimateItems[0].childItems.push(new EstimateItem(component.estimate, 'test'));
      const itemService = TestBed.inject(CostLibraryItemService);
      const itemServiceSpy = jest.spyOn(itemService, 'duplicateImage');
      const itemSpy = itemServiceSpy.mockReturnValue(
        of([
          {
            id: estimateItems[0].id,
            exisitingImageId: estimateItems[0].imageId,
            imageName: estimateItems[0].imageName,
            newImageId: '456',
          },
        ]) as any
      );
      component.doProcessAddedEstimateItems(estimateItems);
      expect(itemSpy).not.toHaveBeenCalled();

      estimateItems[0].imageId = '123';
      estimateItems[0].imageName = 'Image1';
      estimateItems[0].assemblyHeaderId = undefined;
      component.doProcessAddedEstimateItems(estimateItems);
      expect(itemSpy).toHaveBeenCalled();

      const errorSpy = itemServiceSpy.mockReturnValue(throwError('error') as any);
      component.doProcessAddedEstimateItems(estimateItems);
      expect(errorSpy).toHaveBeenCalled();

      // Coverage for undo/redo
      component.onToolbarButton('undo');
      fixture.detectChanges();
      component.onToolbarButton('redo');
    });
  });

  describe('setupEstimateDataAccess', () => {
    it('should initialize estimateDataAccess when called', () => {
      component.setupEstimateDataAccess();
      expect(component.estimateDataAccess).toBeDefined();
      expect(component.estimateDataAccess.isBusyAdding()).toBe(false);
    });
  });

  describe('showTrackableChangeAddErrorMessage', () => {
    it('should display add error snackbar when estimate item add operation fails', () => {
      const estimateItem = new EstimateItem(component.estimate, "estitem1");
      const trackableChangeAdd = new TrackableChangeAddRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const error = {} as HttpErrorResponse;
      const data1 = {estimateId :component.estimate.id, trackableChanges: [trackableChangeAdd], error: error};
      const spySnack = jest.spyOn(component, "showSnackbar");
      const ecNotifier = TestBed.inject(EstimateChangeNotifier);
      ecNotifier.itemsAddFailed$.next(data1);
      expect(spySnack).toHaveBeenCalledWith("errorMessageForServiceFailures.creatingItem", SnackbarEntryMessageType.Error);
    });
  });

  describe('showTrackableChangeUpdateErrorMessage', () => {
    it('should display update-by-method error snackbar when all changes use the same change method', () => {
      const estimateItem = new EstimateItem(component.estimate, "123");
      const trackableChangeUpdate = new TrackableChangeUpdate (estimateItem.id, estimateItem.id, estimateItem.typeId, "id");
      const trackableChangeUpdate2 = new TrackableChangeUpdate (estimateItem.id, estimateItem.id, estimateItem.typeId, "id");
      const error = {} as HttpErrorResponse;
      const data2 = {estimateId :component.estimate.id, trackableChanges: [trackableChangeUpdate, trackableChangeUpdate2], error: error};
      const spySnack = jest.spyOn(component, "showSnackbar");
      const ecNotifier = TestBed.inject(EstimateChangeNotifier);
      trackableChangeUpdate.changeMethod = ChangeMethod.CellModify;
      trackableChangeUpdate2.changeMethod = ChangeMethod.CellModify;
      ecNotifier.itemsUpdateFailed$.next(data2);
      expect(spySnack).toHaveBeenCalledWith("errorMessageForServiceFailures.updatingByMethod", SnackbarEntryMessageType.Error);
    });
  });

  describe('showTrackableChangeUpdateErrorMessage', () => {
    it('should display generic update error snackbar when changes use different change methods', () => {
      const estimateItem = new EstimateItem(component.estimate, "123");
      const trackableChangeUpdate = new TrackableChangeUpdate (estimateItem.id, estimateItem.id, estimateItem.typeId, "id");
      const trackableChangeUpdate2 = new TrackableChangeUpdate (estimateItem.id, estimateItem.id, estimateItem.typeId, "id");
      const error = {} as HttpErrorResponse;
      const data2 = {estimateId :component.estimate.id, trackableChanges: [trackableChangeUpdate, trackableChangeUpdate2], error: error};
      const spySnack = jest.spyOn(component, "showSnackbar");
      const ecNotifier = TestBed.inject(EstimateChangeNotifier);
      trackableChangeUpdate.changeMethod = ChangeMethod.CellModify;
      trackableChangeUpdate2.changeMethod = ChangeMethod.CellPaste;
      ecNotifier.itemsUpdateFailed$.next(data2);
      expect(spySnack).toHaveBeenCalledWith("errorMessageForServiceFailures.updatingItems", SnackbarEntryMessageType.Error);
    });
  });

  describe('showTrackableChangeUpdateErrorMessage', () => {
    it('should display estimate info update error snackbar when estimate info update fails', () => {
      const trackableChangeUpdateEstInfo = new TrackableChangeUpdate (component.estimate.id, component.estimate.id, component.estimate.typeId, "id");
      const error = {} as HttpErrorResponse;
      const data2 = {estimateId :component.estimate.id, trackableChanges: [trackableChangeUpdateEstInfo], error: error};
      const spySnack = jest.spyOn(component, "showSnackbar");
      const ecNotifier = TestBed.inject(EstimateChangeNotifier);
      ecNotifier.itemsUpdateFailed$.next(data2);
      expect(spySnack).toHaveBeenCalledWith("estimateInfo.errorMessage.updateFailedSectionFieldName", SnackbarEntryMessageType.Error);
    });
  });

  describe('showTrackableChangeDeleteErrorMessage', () => {
    it('should display delete error snackbar when estimate item delete operation fails', () => {
      const estimateItem = new EstimateItem(component.estimate, "estitem1");
      const trackableChangeDelete = new TrackableChangeDeleteRecord(estimateItem, ChangeMethod.AddItemFromBrowser);
      const error = {} as HttpErrorResponse;
      const data3 = {estimateId :component.estimate.id, trackableChanges: [trackableChangeDelete], error: error};
      const spySnack = jest.spyOn(component, "showSnackbar");
      const ecNotifier = TestBed.inject(EstimateChangeNotifier);
      ecNotifier.itemsDeleteFailed$.next(data3);
      expect(spySnack).toHaveBeenCalledWith("errorMessageForServiceFailures.deletingItem", SnackbarEntryMessageType.Error);
    });
  });

  describe('parseEstimateIdFromRouter', () => {
    it('Can parse estimate ID from project router', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1/estimates/2/wbs');

      const eid = component.parseEstimateIdFromRouter();
      expect(eid).toBe('2');
      expect(component.estimatesUrl).toBe('/projects/1/estimates');
    });
  });

  describe('gridCellInteraction', () => {
    it('should show delete option when user click on a single cell', () => { // COVERAGE_ONLY
      setupGrid(component);

      const ei = new EstimateItem(component.estimate, 'ei1');
      ei.code = '10';
      ei.description = 'U210';
      component.transition.addEstimateItems(component.estimate, [ei]);
      component.transition.refreshGridAfterAddingItems(ei.id);

      // Select and delete 1 cell (description)
      component.viewState.setSelectionToCell(0, 1);
      //expect(component.estimateCommands.queryDelete()).toBeTruthy();
      //expect(component.estimateCommands.executeDelete()).toBeTruthy();
    });
  });

  describe('showEstimateAddItemPopup', () => {
    it('should display add item modal popup', () => {
      // Show w/ attributeWbsTypeIds
      component.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds = ['wt1'];
      const spy1 = jest.spyOn(component.estimateAddItemPopup, 'show');
      component.showEstimateAddItemPopup();
      fixture.detectChanges();

      const addEstimateComponent = fixture.debugElement.query(By.directive(AddEstimateItemComponent));
      const addEstimateSelector = fixture.debugElement.query(By.css('twineworkspace-add-estimate-item'));

      expect(addEstimateComponent).toBeTruthy();
      expect(addEstimateSelector).toBeTruthy();
      expect(spy1).toHaveBeenCalled();
      expect(component.showAddItemScreen).toBeTruthy();
      expect(component.attributeWbsTypeIds.length).toBe(1);

      // Cancel to hide
      component.closeEstimateAddItemPopup({ takeoffItems: []}, false);

      // Show w/o attributeWbsTypeIds
      component.estimate.estimateInfo.sections.wbs.attributeWbsTypeIds = undefined;
      component.showEstimateAddItemPopup();
      expect(component.attributeWbsTypeIds.length).toBe(0);

      const itemDto = new ItemDto();
      itemDto.id = 'ei1';
      // Set itemDto before code
      itemDto.code = '10:0001';

      // Requires ids
      const item1 = new AddEstimateTakeoffItem()
      item1.loadFromBrowserListItem(BrowserListItem.createFromItemDto(itemDto, ''));

      // Hide it
      component.estimate = new Estimate('test', 'test');
      const spy2 = jest.spyOn(component.estimateAddItemPopup, 'hide');

      component.closeEstimateAddItemPopup({takeoffItems: [item1], attributeWbsTypeIds: ['wt1']}, true);
      expect(spy2).toHaveBeenCalled();

      component.estimateAddItemPopup = undefined;
      component.showEstimateAddItemPopup();
      expect(spy1).toHaveBeenCalled();

      component.closeEstimateAddItemPopup({takeoffItems: [item1], attributeWbsTypeIds: ['wt1']}, true);
      expect(spy2).toHaveBeenCalled();
    });
  });

  xit('should add takeoffqty result value to estimate grid takeoffqty cell for normal item', () => {
    component.estimate = new Estimate('1', 'test');
    component.estimate.typeId = '2';
    const item = new EstimateItem('1', '3');
    item.takeoffQuantity = 5;
    item.takeoffUnit = 'acre';
    component.setTakeoffCalculatorEstimateItem(item);
    component.takeoffCalculator = takeoffCalculatorComponent;
    component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
    component.takeoffCalculator.takeoffCalculatorState.formulaResult = new FormulaResult();

    component.takeoffCalculator.takeoffCalculatorState.formulaResult.unit = 'acre';

    const resultValue = new TakeoffCalculatorResult();
    resultValue.formulaResults = [ {value: 11, name: "", id: "", unit: "acre"}];
    resultValue.values = [];

    let doUnitConversionSpy = jest.spyOn(component.unitRepository, 'doUnitConversion').mockReturnValue(resultValue.formulaResults[0].value);

    component.takeoffQuantityChange.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);

    expect(doUnitConversionSpy).toHaveBeenCalledWith(resultValue.formulaResults[0].value, component.takeoffCalculator.takeoffCalculatorState.formulaResult.unit, item.takeoffUnit);
    expect(component.takeoffCalculator.takeoffCalculatorState.formulaResult.value).toBe(11);
    expect(component.takeoffCalculatorEstimateItem.takeoffQuantity).toBe(16);
  });

  describe('takeoffQuantityChange', () => {
    it('should subtract takeoffqty result value to estimate grid takeoffqty cell for Assembly header item', () => {
      component.estimate = new Estimate('1', 'test');
      component.estimate.typeId = '2';
      const item = new EstimateItem('1', '3');
      item.takeoffQuantity = 5;
      item.takeoffUnit = 'acre';

      let takeoffCalculatorEstimateItem = new EstimateItem('1', '2');
      takeoffCalculatorEstimateItem.isAssemblyHeader = true;
      takeoffCalculatorEstimateItem.childItems = [item];
      component.setTakeoffCalculatorEstimateItem(takeoffCalculatorEstimateItem);

      component.takeoffCalculator = takeoffCalculatorComponent;
      component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult()];
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].value = 6;
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].unit = 'sqft';
      component.takeoffCalculator.takeoffCalculatorState.formulaResult = new FormulaResult();
      component.takeoffCalculator.takeoffCalculatorState.formulaResult.unit = 'acre';

      const resultValue = new TakeoffCalculatorResult();
      resultValue.formulaResults = [ {value: 11, name: "", id: "", unit: "acre"}];
      resultValue.values = [];

      component.takeoffQuantityChange.applyTakeoffCalculatorResult(resultValue, ChangeMethod.SubtractQuantity);
      expect(component.takeoffCalculatorEstimateItem.isAssemblyHeader).toBe(true);
    });
  });

  describe('takeoffQuantityChange', () => {
    it('should not allow to add takeoffqty result value to estimate grid takeoffqty cell if got error on update item takeoff qty', () => {
      component.estimate = new Estimate('1', 'test');
      component.estimate.typeId = '2';
      const item = new EstimateItem('1', '3');
      item.takeoffQuantity = 5;
      item.takeoffUnit = 'acre';
      let takeoffCalculatorEstimateItem = new EstimateItem('1', '2');
      takeoffCalculatorEstimateItem.isAssemblyHeader = true;
      takeoffCalculatorEstimateItem.childItems = [item];
      component.setTakeoffCalculatorEstimateItem(takeoffCalculatorEstimateItem);
      component.takeoffCalculator = takeoffCalculatorComponent;
      component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults = [new FormulaResult()];
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].value = 6;
      component.takeoffCalculator.takeoffCalculatorState.assemblyMemberCalculationResults[0].unit = 'sqft';
      component.takeoffCalculator.takeoffCalculatorState.formulaResult = new FormulaResult();
      component.takeoffCalculator.takeoffCalculatorState.formulaResult.unit = 'acre';

      const resultValue = new TakeoffCalculatorResult();
      resultValue.formulaResults = [ {value: 11, name: "", id: "", unit: ""}];
      resultValue.values = [];

      const updateItemTakeoffQtySpy = jest.spyOn(component.takeoffQuantityChange, 'updateItemTakeoffQty').mockImplementation(() => { throw new Error('error'); });
      component.takeoffQuantityChange.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);
      expect(updateItemTakeoffQtySpy).toHaveBeenCalled();
    });
  });

  describe('takeoffQuantityChange', () => {
    it('should not allow to add takeoffqty result value to estimate grid takeoffqty cell if estimate item is undefined', () => {
      component.setTakeoffCalculatorEstimateItem(undefined);
      const resultValue = new TakeoffCalculatorResult();
      resultValue.formulaResults = [ {value: 11, name: "", id: "", unit: ""}];
      resultValue.values = [];

      const updateItemTakeoffQtySpy = jest.spyOn(component.takeoffQuantityChange, 'updateItemTakeoffQty').mockImplementation(() => { throw new Error('error'); });
      component.takeoffQuantityChange.applyTakeoffCalculatorResult(resultValue, ChangeMethod.AddQuantity);
      expect(updateItemTakeoffQtySpy).not.toHaveBeenCalled();
    });
  });

  xit('should clear wbs type from estimate when wbs hierarchy is deleted', () => {
    let estimate = new Estimate('21', 'test 1');
    const wbsType = new WbsType('1', '1', 'test', 'code');
    const wbsHierarchy = new WbsHierarchy('1', '1', 'test', 'code');

    wbsType.wbsHierarchyId = wbsHierarchy.id;
    wbsHierarchy.wbsTypes = [wbsType];
    estimate.wbsTypes.add(wbsType);

    const stub = TestBed.inject(WbsLoadSaveService);
    component.estimate = estimate;
    const spy = jest.spyOn(stub, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of('1') as any);
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    fixture.detectChanges();
  });

  describe('calculateHeight', () => {
    it('should set grid height when chip items exist and calculate height is called', () => {
      const sorts = [
        new ViewSortInfo(EstimateItem.typeId, 'code', 'Code', DataType.String),
        new ViewSortInfo(EstimateItem.typeId, 'description', 'Description', DataType.String),
      ];

      const sort = EditingViewSortInfo.fromViewSortInfo(sorts[0]);
      component.chipHelper.chipItems.push(sort);
      component.chipListRow = undefined;
      component.gridDiv = { nativeElement: { style: { height: '' } } };
      component.ngAfterViewChecked();
      expect(component.gridDiv.nativeElement.style.height).toBeDefined();

      component.gridDiv = undefined;
      component.calculateHeight();
    });
  });

  xit('should show deleted modal', () => {
    const id = 'deleted-modal';
    const helper = new TestHelper(fixture.debugElement);
    expect(helper.cantHaveIds([id])).toEqual([]);

    component.deleted = true;
    fixture.detectChanges();
    expect(helper.mustHaveIds([id])).toEqual([]);
  });

  function setupServices(eid: string) {
    const estimate = new MEPEstimateDto();
    estimate.id = eid;
    estimate.name = 'test';

    const esSvc = TestBed.inject(EstimateService);
    jest.spyOn(esSvc, 'getById').mockReturnValue(of(estimate) as any);

    const wbsHierarchy = WbsHierarchyVM.createSimpleHierarchy("Est Wbs", 2, estimate.id);

    const item = new EstimateItem(eid, '1');
    const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
    workBreakDownIds[wbsHierarchy.wbsTypes[1].code] = wbsHierarchy.wbsTypes[1].wbsItems[0].id;
    item.costs = {};
    item.workBreakDownIds = workBreakDownIds;

    const result: EstimateItem[] = [];
    result.push(item);
    const eiSvc = TestBed.inject(EstimateItemService);
    jest.spyOn(eiSvc, 'getByEstimateId').mockReturnValue(of(result) as any);
  }

  describe('moveToQuantifyNextPrevEstimateItem', () => {
    it('should go to next and previous item', () => {
      setupGrid(component);
      setupRows(20, component);

      const viewInfo = component.viewState.getViewInfo();
      const ViewInfoKey = viewInfo.key;

      viewInfo.key = '' as ViewInfoKeys;

      const rowCount = component.viewState.viewTable.getRowCount();
      expect(rowCount).toBe(20);

      component.moveToQuantifyNextPrevEstimateItem(0, false);
      let cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(1);

      component.moveToQuantifyNextPrevEstimateItem(1, true);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(0);

      let row4 = component.viewState.getRowAtIndex(4);
      let estimateItem4 = row4.dataItem as EstimateItem;
      estimateItem4.isNormalItem = false;
      component.moveToQuantifyNextPrevEstimateItem(3, false);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(5);

      component.moveToQuantifyNextPrevEstimateItem(5, true);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(3);

      let estimateItemCombined = new EstimateItemGroupRow(component.estimate, "cti");
      estimateItemCombined.groupType = ViewRecGroupType.CombinedTotal;

      row4.dataItem = estimateItemCombined;

      component.moveToQuantifyNextPrevEstimateItem(3, false);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(5);

      component.moveToQuantifyNextPrevEstimateItem(5, true);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(3);

      viewInfo.key = ViewInfoKey;
    });
  });

  describe('moveToQuantifyNextPrevEstimateItem', () => {
    it('should go to next and previous item on a takeoff view', () => {
      setupGrid(component);
      setupRows(20, component);

      const viewInfo = component.viewState.getViewInfo();
      const ViewInfoKey = viewInfo.key;

      viewInfo.key = ViewInfoKeys.Takeoff;

      const rowCount = component.viewState.viewTable.getRowCount();
      expect(rowCount).toBe(20);

      let row4 = component.viewState.getRowAtIndex(4);
      let estimateItem4 = row4.dataItem as EstimateItem;
      estimateItem4.isAssemblyHeader = true;

      let row5 = component.viewState.getRowAtIndex(5);
      let estimateItem5 = row5.dataItem as EstimateItem;
      estimateItem5.isAssemblyMember = true;

      component.moveToQuantifyNextPrevEstimateItem(4, false);
      let cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(6);

      component.moveToQuantifyNextPrevEstimateItem(6, true);
      cellIndexes = component.viewState.getSelectedCellIndexes();
      expect(cellIndexes[0].rowIndex).toBe(4);

      viewInfo.key = ViewInfoKey;
    });
  });


  describe('findItems', () => {
    it('should find items and navigate with find next and find previous when items match', () => {
      setupGrid(component);
      setupRows(20, component);
      const descColIndex = component.spreadsheet.viewState.columns.findIndex((col) => col.fieldName === 'description');

      component.viewState.setSelectionToCell(0, 0);
      //component.setFocusOnSelectedCell(); //code coverage
      component.findState.findLogic.setValueDirect('item 2'); //should find "Item 2" and "Item 20"
      //const sel = {row: 0, col: 0};

      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      let sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(1); //the 2nd row: "Item 2"
      expect(sel.range.column1).toBe(descColIndex); //the 3rd column is Description in the default "Takeoff" view

      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(19); //the 20th row: "Item 20"
      expect(sel.range.column1).toBe(descColIndex);

      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(1); //should wrap around and find the 2nd row again: "Item 2"
      expect(sel.range.column1).toBe(descColIndex);

      component.estimateCommands.executeCommand(FindCommandNames.FindPrevious);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(19); //should wrap around backwards and find the 20th row again: "Item 20"
      expect(sel.range.column1).toBe(descColIndex);

      component.estimateCommands.executeCommand(FindCommandNames.FindPrevious);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(1); //should find the 2nd row: "Item 2"
      expect(sel.range.column1).toBe(descColIndex);

      component.viewState.setSelectionToCell(0, 0);
      component.findState.findLogic.setValueDirect('item'); //should find every item
      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(0); //should stay on the 1st row: "Item 1"
      expect(sel.range.column1).toBe(descColIndex);

      component.findState.matchCase = true;
      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(0); //should not find anything and so stay on same cell selection: "Item 1"
      expect(sel.range.column1).toBe(descColIndex);

      component.findState.matchCase = false;
      component.findState.matchWholeWord = true;
      component.viewState.setSelectionToCell(2, 0); //start past Item 2
      component.findState.findLogic.setValueDirect('item 2'); //should find Item 2 above, not Item 20 below
      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(1);
      expect(sel.range.column1).toBe(descColIndex);

      component.findState.findLogic.setValueDirect('20'); //should find Item 20 below
      component.estimateCommands.executeCommand(FindCommandNames.FindNext);
      sel = component.viewState.getSelection();
      expect(sel.range.row1).toBe(19);
      expect(sel.range.column1).toBe(descColIndex);

      component.findState.findIsExpanded = false;
      component.estimateCommands.executeCommand(FindCommandNames.ToggleFind);
      expect(component.findState.findIsExpanded).toBe(true);

      component.estimateCommands.executeCommand(FindCommandNames.ToggleFind);
      expect(component.findState.findIsExpanded).toBe(false);
    });
  });

  describe('setManageTotalsPagePanelVisibilty', () => {
    it('should show manage totals page panel and handle confirm and cancel when visibility is true', () => {
      component.setManageTotalsPagePanelVisibilty(true);
      expect(component.showManageTotalsPage).toBeTruthy();
      component.totalsPageConfirmOk();
      component.totalsPageConfirmCancel();
    });

    it('should hide manage totals page panel when visibility is set to false', () => {
      //const value = {showTotalsPageItems: false }
      component.setManageTotalsPagePanelVisibilty(false);
      expect(component.showManageTotalsPage).toBeFalsy();
    });
  });

  describe('restoreTotalsPageItem', () => {
    it('should add totals page item to estimate when restored', () => {
      const initialLength = component.estimate.totalsPageItems.length;
      const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
      // Don't spy or it'll be stubbed
      //const spy = jest.spyOn(component, 'totalsPageItemFieldChanged');
      component.restoreTotalsPageItem(totalsPageItem);
      expect(component.estimate.totalsPageItems.length).toBe(initialLength + 1);
    });
  });

  describe('totalsPageItemAdded', () => {
    it('should set estimateId on added totals page item and support undo redo', () => {
      component.changeView(ViewInfoKeys.TotalsPage);
      expect(component.panelToolbarItemTakeoffCalc.disabled).toBeTruthy();

      // TODO: Right logic
      const totalsPageItem = new TotalsPageItem('', '1', 'item1', TotalsPageItemType.Markup, MarkupCalcType.Percent);
      component.totalsPageItemAdded({ item: totalsPageItem, method: ChangeMethod.RowAdd });
      expect(totalsPageItem.estimateId).toBe(component.estimate.id);

      component.totalsPageItemDeleted(totalsPageItem);

      // Coverage for undo/redo
      component.onToolbarButton('undo');
      fixture.detectChanges();
      component.onToolbarButton('redo');
    });
  });

  describe('isChoosable', () => {
    const wbsType = new WbsType("1", "2", "Uniformat 3", "Uniformat#3");

    it('should return true for normal item wbs fields ', () => {
      const estimateItem = new EstimateItem("1", "2");

      const result = component.isChoosable(estimateItem, EstimateItem.composeWbsItemFieldName(wbsType, "name"));
      expect(result.isChoosableColumn).toBe(true);
      expect(result.canOpenChooser).toBe(true);
      expect(result.isReadOnly).toBe(false);
    });

    it('should return true for combineLikeItem wbs fields ', () => {
      const estimateItemCombineLikeItems = new EstimateItemGroupRow("1", "2", ViewRecGroupType.CombinedTotal);
      const result = component.isChoosable(estimateItemCombineLikeItems, EstimateItem.composeWbsItemFieldName(wbsType, "name"));
      expect(result.isChoosableColumn).toBe(true);
      expect(result.canOpenChooser).toBe(true);
      expect(result.isReadOnly).toBe(false);
    });

    it('should return false for item with equipment cost ', () => {
      const estimate = new Estimate('equip-estimate');
      const costType = new CostType(estimate, 'equip-type', 'Equipment Type', 'EQUIP', CostCategory.Equipment);
      estimate.costTypes.add(costType);

      const estimateItem = new EstimateItem(estimate, 'equip-item');
      const costItem = new CostItem(estimate, 'equipment-cost');
      costItem.costType = costType;
      costItem.costTypeId = costType.id;
      costItem.costCategory = costType.costCategory;
      costItem.code = 'EQUIPMENT-CODE';
      costItem.estimateItem = estimateItem;
      costItem.itemId = estimateItem.id;
      costType.costItems.add(costItem);
      estimateItem.costItemsByCode[costType.code] = costItem;

      const fieldName = EstimateItem.composeCostItemFieldName(costType, CostItem.nameof('code'));
      const result = component.isChoosable(estimateItem, fieldName);

      expect(result.isChoosableColumn).toBe(false);
      expect(result.canOpenChooser).toBe(false);
      expect(result.isReadOnly).toBe(false);
    });

    it('should return true for item with labor cost ', () => {
      component.featureEnableRateTables = true;
      const estimate = new Estimate('labor-estimate');
      const costType = new CostType(estimate, 'labor-type', 'Labor Type', 'LAB');
      costType.costCategory = CostCategory.Labor;
      estimate.costTypes.add(costType);

      const estimateItem = new EstimateItem(estimate, 'labor-item');
      const costItem = new CostItem(estimate, 'labor-cost');
      costItem.costType = costType;
      costItem.costTypeId = costType.id;
      costItem.costCategory = costType.costCategory;
      costItem.code = 'LABOR-CODE';
      costItem.estimateItem = estimateItem;
      costItem.itemId = estimateItem.id;
      costType.costItems.add(costItem);
      estimateItem.costItemsByCode[costType.code] = costItem;

      const fieldName = EstimateItem.composeCostItemFieldName(costType, CostItem.nameof('code'));
      const result = component.isChoosable(estimateItem, fieldName);

      expect(result.isChoosableColumn).toBe(true);
      expect(result.canOpenChooser).toBe(true);
      expect(result.isReadOnly).toBe(false);
    });

    it('should return false for labor cost when rate tables disabled', () => {
      component.featureEnableRateTables = false;
      const estimate = new Estimate('labor-disabled-estimate');
      const costType = new CostType(estimate, 'labor-type-disabled', 'Labor Type', 'LAB', CostCategory.Labor);
      estimate.costTypes.add(costType);

      const estimateItem = new EstimateItem(estimate, 'labor-disabled-item');
      const costItem = new CostItem(estimate, 'labor-disabled-cost');
      costItem.costType = costType;
      costItem.costTypeId = costType.id;
      costItem.costCategory = costType.costCategory;
      costItem.code = 'LABOR-DISABLED-CODE';
      costItem.estimateItem = estimateItem;
      costItem.itemId = estimateItem.id;
      costType.costItems.add(costItem);
      estimateItem.costItemsByCode[costType.code] = costItem;

      const fieldName = EstimateItem.composeCostItemFieldName(costType, CostItem.nameof('code'));
      const result = component.isChoosable(estimateItem, fieldName);

      expect(result.isChoosableColumn).toBe(false);
      expect(result.canOpenChooser).toBe(false);
      expect(result.isReadOnly).toBe(false);
    });
  });

  describe('changeView', () => {
    it('should refresh combineLikeItems toolbar button on changeView', () => {
      const spy = jest.spyOn(component.estimateCommands, "queryCommand");
      component.changeView(ViewInfoKeys.TotalsPage);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.CombineLikeItems, true);
    });
  });

  describe('gridCellDblClicked', () => {
    it('should handle estimateItem choose crew', () => {
      const costType = estimate.costTypes.getAll()[0];
      const columnInfo = new ViewColumnInfo(EstimateItem.composeCostItemFieldName(costType, 'code'), 'Crew', DataType.String);
      const estimateItem = estimate.estimateItems.getAll()[0];
      const viewRow = new ViewRow(estimateItem);

      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(columnInfo);
      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(viewRow);
      const spyChooseCrew = jest.spyOn(component, 'openChooseCrewDialog');

      const handled = component.gridCellDblClicked({event: new MouseEvent('type'), rowIndex: 0, columnIndex: 0});
      expect(handled).toBe(true);
      expect(spyChooseCrew).toHaveBeenCalled();
    });

    it('should handle estimateItem choose wbs', () => {

      const columnInfo = new ViewColumnInfo(EstimateItem.composeWbsItemFieldName('minor', 'code'), 'Minor Section Code', DataType.String);
      const estimateItem = estimate.estimateItems.getAll()[0];
      const viewRow = new ViewRow(estimateItem);

      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(columnInfo);
      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(viewRow);

      const spyChooseWbs = jest.spyOn(component, 'showChooseWbsItemDialog');

      const handled = component.gridCellDblClicked({event: new MouseEvent('type'), rowIndex: 0, columnIndex: 0});
      expect(handled).toBe(true);
      expect(spyChooseWbs).toHaveBeenCalled();
    });

    it('should not handle TotalsPageItem', () => {
      const columnInfo = new ViewColumnInfo('active', 'Active', DataType.String);
      const viewRow = new ViewRow(new TotalsPageItem(component.estimate, 'tpi1'));
      jest.spyOn(component.viewState, 'getColumnAtIndex').mockReturnValue(columnInfo);
      jest.spyOn(component.viewState, 'getRowAtIndex').mockReturnValue(viewRow);

      const handled = component.gridCellDblClicked({event: new MouseEvent('type'), rowIndex: 0, columnIndex: 0});
      expect(handled).toBe(false);
    });
  });

  xit('should double click row header/cell and F2', () => {
    setupGrid(component);
    setupRows(1, component);

    const spy1 = jest.spyOn(component.itemExplorerDialog, 'show');
    component.gridRowHeaderDblClicked({ event: undefined, rowIndex: 0 });
    expect(spy1).toHaveBeenCalled();

    const spy2 = jest.spyOn(component.itemExplorerDialog, 'hide');
    component.hideItemExplorer(undefined);
    expect(spy2).toHaveBeenCalled();

    component.gridCellDblClicked({ event: undefined, rowIndex: 0, columnIndex: 0 });

    //TODO:
    // component.viewState.setSelectionToCell(0, 0);
    // component.gridCommandKeyPressed({key: KeyboardEventKey.F2} as KeyboardEvent);

    component.changeView(ViewInfoKeys.TotalsPage);
    fixture.detectChanges();
    const setManageTotalsPagePanelVisibiltySpy = jest.spyOn(component, 'setManageTotalsPagePanelVisibilty');
    component.gridRowHeaderDblClicked({ event: undefined, rowIndex: 0 });
    expect(setManageTotalsPagePanelVisibiltySpy).not.toHaveBeenCalled();

    component.hideItemExplorer(undefined);
    component.itemExplorerDialog = undefined;
    component.hideItemExplorer(undefined);

    // Coverage
    component.hideRepriceDialog({ repriceDetails: undefined });
    component.hideRepriceDialog(undefined);
  });

  describe('gridRowHeaderClicked', () => {
    it('should click rowheader', () => {
      component.gridRowHeaderClicked(true);
      expect(component.toolbarHelper.getItem('delete').disabled).toBeFalsy();

      // component.gridRowHeaderClicked(false)
      // expect(component.toolbarHelper.getItem('delete').disabled).toBeTruthy();
    });
  });

  describe('project estimates and cost library subscriptions', () => {
    it('should subscribe to project estimates and cost libraries on init', () => {
      const estimate = new MEPEstimateDto();
      estimate.projectId = '2';

      component.estimate = new Estimate('1', 'Test');
      component.estimate.projectId = estimate.projectId;

      const allEstimates = jest.spyOn(TestBed.inject(EstimatesFacade), 'allEstimates$', 'get').mockReturnValue(
        of([estimate]) as any
      );
      component.ngOnInit();
      expect(allEstimates).toHaveBeenCalled();

      fixture.detectChanges();
      allEstimates.mockReturnValue(of([]));
      component.ngOnInit();
      expect(allEstimates).toHaveBeenCalled();

      component.onOpenSidePanel();
      const sharedEstSpy = jest.spyOn(
        TestBed.inject(SharedEstimateService),
        'selectedEstimateId$',
        'get'
      ).mockReturnValue(of('1') as any);
      component.ngOnInit();
      expect(sharedEstSpy).toHaveBeenCalled();

      const clSpy = jest.spyOn(TestBed.inject(CostLibrariesFacade), 'allCostlibraries$', 'get').mockReturnValue(
        of([
          { name: 'CL1', isOnline: true },
          { name: 'CL2', isOnline: true },
        ]) as any
      );
      component.ngOnInit();
      expect(clSpy).toHaveBeenCalled();
    });
  });

  describe('spreadSheetSelectedItemChanged', () => {
    it('takeoff calculator state values should be empty if the selected item is an empty bottom row', () => {
      // for empty bottom row the entity should be undefined
      const entity = undefined;
      component.takeoffCalculator = takeoffCalculatorComponent;
      component.takeoffCalculator.takeoffCalculatorState = new TakeoffCalculatorState(undefined, undefined, undefined);
      component.takeoffCalculator.takeoffCalculatorState.variablesList = [];
      const setupTakeoffCalculatorOnEstimateItemSpy = jest.spyOn(component, 'setTakeoffCalculatorEstimateItem');
      component.spreadSheetSelectedItemChanged(entity);
      expect(setupTakeoffCalculatorOnEstimateItemSpy).toHaveBeenCalledWith(undefined);
      expect(component.takeoffCalculator.takeoffCalculatorState.variablesList.length).toBe(0);
      expect(component.takeoffCalculatorValues.length).toBe(0);
    });
  });

  describe('spreadSheetSelectedItemChanged', () => {
    it('should update takeoff calculator estimate item and notify multi window manager when selection changes', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);

      expect(component.takeoffCalculatorEstimateItem).toBeUndefined();

      component.takeoffCalculator = takeoffCalculatorComponent;
      component.takeoffCalculator.setupTakeoffCalculatorOnEstimateItem = jest.fn();
      component.takeoffCalculator.isAutoFormulaLoaded = jest.fn().mockReturnValue(true);
      component.panelToolbarItemTakeoffCalc.selected = true;
      component.spreadSheetSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id')));
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
      expect(component.selectedTotalsPageItemId).toBeFalsy();

      component.spreadSheetSelectedItemChanged(new ViewRow(new EstimateItem('eid', 'id1')));

      const entity = new EstimateItem('eid', 'id1');
      const viewRow = new ViewRow(entity);
      entity.formulaId = '1';
      component.spreadSheetSelectedItemChanged(viewRow);
      component.itemFieldChanged(entity.id, 'formulaId', ChangeMethod.CellEdit);

      const entity1 = new TotalsPageRowItem('eid', 'id2');
      const viewRow1 = new ViewRow(entity1);
      component.spreadSheetSelectedItemChanged(viewRow1);

      entity1.type = TotalsPageRowItemType.LedgerCostType;
      entity1.estimate = <any>{ totalsPageItemNetCostId: '1' };
      component.spreadSheetSelectedItemChanged(viewRow1);

      component.itemFieldChanged('id1', 'takeoffUnit', ChangeMethod.CellEdit);
      const selection = component.viewState.getSelection();
      component.viewState.gridSelectionChangedHandler(selection);
      component.viewState.gridSelectedItemChangedHandler();

      const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
      jest.spyOn(estimateItemsFacade, 'selectEstimateItem');

      component.itemFieldChanged('id2', 'takeoffUnit', ChangeMethod.CellEdit);

      const expectedMessage = { estimateId: 'eid', type: 'estimateItem', item: entity };
      expect(multiWindowManager.sendMessageToChild).toHaveBeenCalled();
    });
  });

  describe('itemFieldChanged', () => {
    it('should not emit estimate item to redux and multi window service if costItems field is changed', () => {
      const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
      jest.spyOn(estimateItemsFacade, 'selectEstimateItem');

      const multiWindowManager = TestBed.inject(MultiWindowManager);

      component.itemFieldChanged('id-1', 'costItemsByCode', ChangeMethod.CellEdit);

      expect(estimateItemsFacade.selectEstimateItem).not.toHaveBeenCalled();
      expect(multiWindowManager.sendMessageToChild).not.toHaveBeenCalled();
    });
  });

  describe('itemFieldChanged', () => {
    it('should not emit estimate item to redux and multi window service if wbsItems field is changed', () => {
      const estimateItemsFacade = TestBed.inject(EstimateItemsFacade);
      jest.spyOn(estimateItemsFacade, 'selectEstimateItem');

      const multiWindowManager = TestBed.inject(MultiWindowManager);

      component.itemFieldChanged('id-1', 'wbsItemsByCode', ChangeMethod.CellEdit);

      expect(estimateItemsFacade.selectEstimateItem).not.toHaveBeenCalled();
      expect(multiWindowManager.sendMessageToChild).not.toHaveBeenCalled();
    });
  });

  describe('viewTableCriteriaChanged', () => {
    it('should query combined like items on combinedLikeItemsInfoChanged via viewTableCriteriaChanged', () => {
      const spy = jest.spyOn(component.estimateCommands, 'queryCommand');
      component.viewState.combineLikeItemsInfoChanged();
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.CombineLikeItems, true);
    });
  });

  describe('setTakeoffCalculatorEstimateItem', () => {
    const eid = 'eid';

    it('should set takeoff calculator estimate item for various item types including assembly header and member', () => {
      // Footer case
      component.setTakeoffCalculatorEstimateItem(new EstimateItemParentFooter(eid, '0'));
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();

      // Formula found
      const estItem = new EstimateItem(eid, '3');
      estItem.formulaId = '1';
      const formula = new Formula();
      formula.id = estItem.formulaId;
      formula.variables = [new Variable()];
      formula.variables[0].initialValue = 0;

      jest.spyOn(TestBed.inject(FormulaRepository), 'getById').mockReturnValue(of(formula) as any);
      component.setTakeoffCalculatorEstimateItem(estItem);

      // Header
      const header = new EstimateItem(eid, '1');
      header.assemblyHeaderId = '1';
      const child = new EstimateItem(eid, '2');
      header.childItems = [child];
      child.description = 'desc';
      child.takeoffUnit = 'sqft';
      child.assemblyHeaderId = undefined;
      child.assemblyMemberId = '1';

      jest.spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').mockReturnValue(of(formula) as any);
      component.setTakeoffCalculatorEstimateItem(header);

      jest.spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyMemberFormulaById').mockReturnValue(
        of(formula) as any
      );
      component.setTakeoffCalculatorEstimateItem(child);
    });

    it('should still set takeoff calculator item when formula is not found for assembly header', () => {
      const header = new EstimateItem(eid, '1');
      header.assemblyHeaderId = '1';
      jest.spyOn(TestBed.inject(FormulaRepository), 'getById').mockReturnValue(of(undefined) as any);
      jest.spyOn(TestBed.inject(AssemblyFormulaRepository), 'getAssemblyFormulaById').mockReturnValue(of(undefined) as any);

      component.setTakeoffCalculatorEstimateItem(header);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    });

    it('should still set takeoff calculator item when formula is not found for estimate item', () => {
      const estItem = new EstimateItem(eid, '0');
      estItem.formulaId = '1';
      jest.spyOn(TestBed.inject(FormulaRepository), 'getById').mockReturnValue(of(undefined) as any);
      component.setTakeoffCalculatorEstimateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    });

    it('should still set takeoff calculator item when formula retrieval throws an error', () => {
      const estItem = new EstimateItem(eid, '0');
      estItem.formulaId = '1';
      estItem.assemblyHeaderId = undefined;
      estItem.assemblyMemberId = '1';
      jest.spyOn(TestBed.inject(FormulaRepository), 'getById').mockReturnValue(throwError('error') as any);
      component.setTakeoffCalculatorEstimateItem(estItem);
      expect(component.takeoffCalculatorEstimateItem).toBeDefined();
    });
  });

  describe('onWBSCreate', () => {
    it('On adding new wbs, It should update the list of field Infos', () => {
      const eid = '1';
      setupServices(eid);

      const wbsHierarchy = WbsHierarchyVM.createSimpleHierarchy("Alternate 1", 2, eid);

      const data = { wbsHierarchy: wbsHierarchy, caller: 'alternate' };
      component.onWBSCreate(data);
      expect(component.estimateItemFieldInfoDisplayCategories.length).toBeGreaterThan(0);
      expect(component.wbsCreateCaller).toBe(data.caller);

      // Coverage
      component.onEditWbsItems({wbsTypeId : wbsHierarchy.id, caller: "alternate"});

      let wbsType = { code: '1', id: '1', isOnline: false, name: 'wbs' } as WbsType;
      wbsType.wbsItems = new RepositoryById<WbsItem>();
      wbsType.wbsItems.add(new WbsItem('id', 'id', '11', 'item 1'));
      component.estimate = new Estimate('test', 'test');
      component.estimate.wbsHierarchies.add(new WbsHierarchy(component.estimate.id, 'id', 'name', '111', [wbsType]));
      component.estimate.wbsTypes.add(wbsType);
      component.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds = ['wt1'];
      component.editingWbsInEstimateWbsHierarchyId = 'id';

      component.onCloseWbsItemsTable({ code: '1', id: '1', isOnline: true, name: 'wbs edited', wbsTypes: [{ id: "3", isOnline: true, name: "name"}] });
      expect(component.estimate.wbsHierarchies.getAll()[0].name).toEqual('wbs edited');
      expect(component.alternateWbsTypeIds).toBeDefined();
    });
  });

  describe('onWBSCreate', () => {
    it('On deleting the wbs, It should update the list of field Infos', () => {
      const eid = '1';
      setupServices(eid);

      const wbsHierarchy = WbsHierarchyVM.createSimpleHierarchy("Alternate 1", 2, eid);

      const data = { wbsHierarchy: wbsHierarchy, caller: 'alternate' };
      component.onWBSCreate(data);
      expect(component.estimateItemFieldInfoDisplayCategories.length).toBeGreaterThan(0);
      expect(component.wbsCreateCaller).toBe(data.caller);

      component.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds = ['2'];

      // const stub1 = TestBed.inject(WbsHierarchyNotifier);
      // stub1.itemsUpdated.emit({ wbsHierarchyId: wt1.id, changeType: ChangeType.Delete });

      expect(component.estimate.wbsHierarchies.getAll().length).toBe(1);
    });
  });

  describe('navigateToDrawingsPage', () => {
    it('should open drawings page in new window when 2d takeoff button dialog applied', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);

      const estimateFacade = TestBed.inject(EstimatesFacade);
      const openingCanvasTabSpy = jest.spyOn(estimateFacade, 'openingCanvasTab');

      multiWindowManager.isAnyChildRegistered = jest.fn().mockReturnValue(false);

      const router = TestBed.inject(Router);
      const serializeUrlSpy = jest.spyOn(router, 'serializeUrl');
      jest.spyOn(window, 'open');

      component.navigateToDrawingsPage();

      let expectedUrlTree = router.createUrlTree(['/drawings'], { queryParams: { estimateId: component.estimate.id } });

      expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
      expect(openingCanvasTabSpy).toHaveBeenCalled();
      expect(multiWindowManager.isAnyChildRegistered).toHaveBeenCalled();
      expect(multiWindowManager.promoteToParent).toHaveBeenCalled();
    });
  });

  describe('simplePopupOk', () => {
    it('should hide simple modal when simplePopupOk is called', () => {
      const spy = jest.spyOn(component.simpleModal, 'hide');
      component.simplePopupOk();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateFromLinkedMeasurementsConfirmOk', () => {
    it('should hide modal and emit confirm clicked when ok is pressed', () => {
      const spyHide = jest.spyOn(component.updateFromLinkedMeasurementsConfirmModal, 'hide');
      const modalAdapter = component.modalAdapters.find((mw) => mw.id == ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal);
      const spyConfirmClicked = jest.spyOn(modalAdapter, 'confirmClicked');
      component.updateFromLinkedMeasurementsConfirmOk();

      expect(spyHide).toHaveBeenCalled();
      expect(spyConfirmClicked).toHaveBeenCalled();
    });
  });

  describe('updateFromLinkedMeasurementsConfirmCancel', () => {
    it('should hide modal and emit cancel clicked when cancel is pressed', () => {
      const spyHide = jest.spyOn(component.updateFromLinkedMeasurementsConfirmModal, 'hide');
      const modalAdapter = component.modalAdapters.find((mw) => mw.id == ModalAdapterIds.UpdateFromLinkedMeasurementsConfirmModal);
      const spyCancelClicked = jest.spyOn(modalAdapter, 'cancelClicked');
      component.updateFromLinkedMeasurementsConfirmCancel();

      expect(spyHide).toHaveBeenCalled();
      expect(spyCancelClicked).toHaveBeenCalled();
    });
  });

  describe('gotEstimateData', () => {
    it('should load labor equipment data only when rate tables are enabled', () => {
      component.estimateStatusBar = {} as any;
      (component as any).customAutoCompleteEditor = {
        setCostTypes: jest.fn(),
        setKeyQuantityTypes: jest.fn(),
        setCrews: jest.fn(),
        setLaborDatabases: jest.fn(),
        setLaborRateTables: jest.fn(),
        setEquipmentDatabases: jest.fn(),
        setEquipmentRateTables: jest.fn(),
      };
      const labEqAllData = {
        databases: [],
        trades: [],
        crews: [],
        rateTables: [],
        rateTableMembers: [],
      } as any;
      const loadLabEqSpy = jest.spyOn(component as any, 'loadLabEqIntoEstimate').mockImplementation(() => {});

      component.featureEnableRateTables = true;
      (component as any).gotEstimateData([], [], [], [], undefined, [], [], labEqAllData);
      expect(loadLabEqSpy).toHaveBeenCalledTimes(1);

      loadLabEqSpy.mockClear();
      component.featureEnableRateTables = false;
      (component as any).gotEstimateData([], [], [], [], undefined, [], [], labEqAllData);
      expect(loadLabEqSpy).not.toHaveBeenCalled();
    });
  });

  describe('ngAfterViewInit', () => {
    it('should include chooseCrew modal when rate tables are enabled', () => {
      component.modalAdapters = [];
      component.featureEnableRateTables = true;
      component.ngAfterViewInit();
      const chooseCrewAdapter = component.modalAdapters.find((adapter) => adapter.id === 'chooseCrew');
      expect(chooseCrewAdapter).toBeDefined();
    });

    it('should skip chooseCrew modal when rate tables are disabled', () => {
      component.modalAdapters = [];
      component.featureEnableRateTables = false;
      component.ngAfterViewInit();
      const chooseCrewAdapter = component.modalAdapters.find((adapter) => adapter.id === 'chooseCrew');
      expect(chooseCrewAdapter).toBeUndefined();
    });
  });

  describe('takeoffCalculatorService changes', () => {
    function createComponent() {
      fixture = TestBed.createComponent(EstimateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    }

    xit('changes should be detected whenever takeoff quantity result is changed with add button click', () => {
      const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
      createComponent();
      const onAddOrSubtractSpy = jest.spyOn(component.takeoffQuantityChange, 'applyTakeoffCalculatorResult');
      const result = new TakeoffCalculatorResult();
      result.formulaResults = [ new FormulaResult("1", "", 3, "ft")];
      var change = { key: TakeoffCalculatorMessageKey.Add, value: result };
      takeoffCalculatorService.changes$ = of(change);

      component.ngOnInit();
      fixture.detectChanges();
      expect(onAddOrSubtractSpy).toHaveBeenCalledWith(result, ChangeMethod.AddQuantity);
    });

    xit('changes should be detected whenever takeoff quantity result is changed with subtract button click', () => {
      const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
      createComponent();
      const onAddOrSubtractSpy = jest.spyOn(component.takeoffQuantityChange, 'applyTakeoffCalculatorResult');
      const result = new TakeoffCalculatorResult();
      result.formulaResults = [ new FormulaResult("1", "", 3, "ft")];
      var change = { key: TakeoffCalculatorMessageKey.Subtract, value: result };
      takeoffCalculatorService.changes$ = of(change);

      component.ngOnInit();
      fixture.detectChanges();
      expect(onAddOrSubtractSpy).toHaveBeenCalledWith(result, ChangeMethod.SubtractQuantity);
    });

    it('should not call applyTakeoffCalculatorResult when change value is null', () => {
      const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
      createComponent();
      const onAddOrSubtractSpy = jest.spyOn(component.takeoffQuantityChange, 'applyTakeoffCalculatorResult');
      var change = { key: TakeoffCalculatorMessageKey.Add, value: null };
      takeoffCalculatorService.changes$ = of(change);

      component.ngOnInit();
      fixture.detectChanges();
      expect(onAddOrSubtractSpy).not.toHaveBeenCalled();
    });

    // it('should call unLinkAnnotationToVariable function if change unlink action is performed', () => {
    //   const takeoffCalculatorService = TestBed.inject(TakeoffCalculatorService);
    //   createComponent();
    //   const unLinkAnnotationToVariableSpy = jest.spyOn(component, 'unLinkAnnotationToVariable');
    //   const value = JSON.stringify({ unlinkItemId: 'Item 1', deletedAnnotationGroupId: 'a-123' });
    //   const change = { key: component.unlinkKey, value: { value: value } };
    //   takeoffCalculatorService.changes$ = of(change);

    //   component.ngOnInit();
    //   expect(unLinkAnnotationToVariableSpy).toHaveBeenCalledWith(change);
    // });

    // xit('changes should be detected whenever unlink is performed', () => {
    //   const canvasLink = new CanvasLink();
    //   canvasLink.annotationId = 'a-123';
    //   canvasLink.drawingId = 'd-123';
    //   canvasLink.variableId = 'v-123';
    //   canvasLink.variableName = 'X';

    //   const estimate = new Estimate('1');
    //   const estimateItem = new EstimateItem(estimate, 'est-1');
    //   estimateItem.takeoffId = 'Item 1';
    //   const canvasLinkKey = CanvasLink.composeKey(canvasLink.passNumber, canvasLink.variableName);
    //   createComponent();

    //   component.estimate = estimate;
    //   component.estimate.estimateItems.add(estimateItem)
    //   const value = JSON.stringify({ unlinkItemId: 'Item 1', deletedAnnotationGroupId: 'a-123' });
    //   const change = { key: component.unlinkKey, value: { value: value } };

    //   component.unLinkAnnotationToVariable(change);
    //   expect(component.variablesLinks).toBeDefined();
    // });
  });

  //TODO:
  // it('Ctrl-cvxd', () => {
  //   setupViewColumns();
  //   setupRows(3);
  //   ['c', 'v', 'x', 'd'].forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined());

  //   const row = component.flexGrid.rows[0] as ViewRow;
  //   ['c', 'v', 'x', KeyboardEventKey.Delete].forEach(key => {
  //     component.viewState.setSelectionToCell(0, 1);
  //     component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
  //     expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined();
  //   });

  //   // queryXXX
  //   jest.spyOn(component, 'queryClipboardCopy').mockReturnValue(true);
  //   component.clipboardCopy();

  //   jest.spyOn(component, 'queryClipboardPaste').mockReturnValue(true);
  //   component.clipboardPaste();

  //   jest.spyOn(component, 'queryClipboardCut').mockReturnValue(true);
  //   component.clipboardCut();

  //   jest.spyOn(component, 'queryClipboardDelete').mockReturnValue(true);
  //   component.clipboardDelete();

  //   jest.spyOn(component, 'queryFilldown').mockReturnValue(true);
  //   component.filldown();
  // });

  // This file was TOO long (2400+ lines), and below is just one way to break it apart
  describe('estimateWbsAlternates', () => {
    it('estWbsAlterTests', () => { // COVERAGE_ONLY
      estWbsAlterTests(component);
    });
  });
  // DEV: If you need to add more tests, see if you can follow the above way
  // I managed to bring Branches to > 80% on 6/16/2022!

  describe('panelToolbarChangeView', () => {
    it('should update item texts and change views when panelToolbarChangeView is called', () => {
      expect(component.panelToolbarHelper).toBeDefined();

      component.panelToolbarHelper.updateItemTexts('prefix.', <any>{ translate: (key: string) => key });
      component.panelToolbarChangeView(false, false, false);
      component.panelToolbarChangeView(true, true, false);

      component.panelToolbarHelper.selectItem(PtbItemNames.estimateWbs);
      component.panelToolbarHelper.selectItem(PtbItemNames.takeoffCalculator);
      expect(component.activeTakeoffPanel).toBeTruthy();

      component.panelToolbarHelper.deselectSelected();
      component.panelToolbarHelper.findAndEnableItem();
    });
  });

  describe('featureTakeoffCalculatorRefactoring', () => {
    it('should call getFlagStatus with Twine_TakeoffCalculatorRefactoring', () => {
      expect((component as any).featureFlagsApi.getFlagStatus).toHaveBeenCalledWith('Twine_TakeoffCalculatorRefactoring');
    });

    it('should return false by default from featureTakeoffCalculatorRefactoring signal', () => {
      expect((component as any).featureTakeoffCalculatorRefactoring()).toBe(false);
    });
  });

  describe('updateToolbarButtonTooltips', () => {
    it('should leave separator text and tooltips unchanged for both estimate toolbars', () => {
      component.updateToolbarButtonTooltips(undefined);

      const spreadsheetSeparators = component.toolbarItems.filter((item) => item.isSeparator());
      expect(spreadsheetSeparators.every((item) => item.toolTip === '')).toBe(true);

      component.panelToolbarHelper.updateItemTexts('prefix.', <any>{ translate: (key: string) => key });

      const panelSeparator = component.panelToolbarHelper.items.find((item) => item.isSeparator());
      expect(panelSeparator).toBeDefined();
      expect(panelSeparator.caption).toBeUndefined();
      expect(panelSeparator.panelTitle).toBeUndefined();
    });
  });

  describe('createPanelToolbarItems', () => {
    it('createPanelToolbarItems should return expected panel toolbar items', () => {
      const items = component.createPanelToolbarItems();

      expect(items.length).toBe(8);
      expect(items[0].name).toBe('main-separator');
      expect(items[0].isSeparator()).toBe(true);

      const actionableItems = items.slice(1);
      expect(actionableItems.map((item) => item.name)).toEqual([
        PtbItemNames.estimateInfo,
        PtbItemNames.estimateWbs,
        PtbItemNames.groupSort,
        PtbItemNames.filter,
        PtbItemNames.takeoffCalculator,
        PtbItemNames.changeHistory,
        PtbItemNames.alternate,
      ]);
      expect(actionableItems.map((item) => item.caption)).toEqual([
        'Estimate Info',
        'Estimate WBS',
        'Group / Sort',
        'Filter',
        'Takeoff Calculator',
        'History of Changes',
        'Alternate',
      ]);
      expect(actionableItems.every((item) => item.isSvgIcon)).toBe(true);
    });
  });

  describe('toolbarItems', () => {
    it('toolbarItems should contain expected items and separators', () => {
      const items = component.toolbarItems;
      const separators = items.filter(i => i.isSeparator());
      const nonSeparators = items.filter(i => !i.isSeparator());

      expect(separators.length).toBe(4);

      const ids = nonSeparators.map(i => i.id);
      expect(ids).toEqual([
        'refresh',
        'undo',
        'redo',
        'addNew',
        'cut',
        'copy',
        'paste',
        'modifyCells',
        'combineLikeItems',
        'updateEstimateItemsFromLinkedMeasurements',
        'reprice',
        'delete',
      ]);

      const cmdNames = nonSeparators.map(i => i.cmdName);
      expect(cmdNames).toEqual([
        SpreadsheetRowCellCommandNames.Refresh,
        SpreadsheetRowCellCommandNames.Undo,
        SpreadsheetRowCellCommandNames.Redo,
        SpreadsheetRowCellCommandNames.AddNew,
        SpreadsheetRowCellCommandNames.ClipboardCut,
        SpreadsheetRowCellCommandNames.ClipboardCopy,
        SpreadsheetRowCellCommandNames.ClipboardPaste,
        SpreadsheetRowCellCommandNames.ModifyCells,
        SpreadsheetRowCellCommandNames.CombineLikeItems,
        EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements,
        EstimateItemCommandNames.RepriceEstimateItem,
        SpreadsheetRowCellCommandNames.Delete,
      ]);
    });
  });

  describe('gridCellDblClicked', () => {
    it('should assign chosen labor crew to item', () => {
      setupGrid(component);
      setupRows(20, component);

      //get an estimate item
      const viewRow = component.viewState.getRowAtIndex(0);
      const item = viewRow.dataItem as undefined as EstimateItem;

      //set up estimate costtypes
      component.estimate.costTypes.clear();
      const costType = new CostType("estId", "ctId", "Labor", "Labor");
      costType.costCategory = CostCategory.Labor;
      component.estimate.costTypes.add(costType);

      //add a Labor costitem to the estimate item
      const labor = new CostItem("estId", "itemId");
      labor.costType = costType;
      item.costItemsByCode[costType.code] = labor;

      //add a Labor Crew column and set spread selection
      const fieldName = EstimateItem.composeCostItemFieldName(costType, "code"); //"costItemsByCode.Labor.code"
      const col = new ViewColumnInfo(fieldName, "Labor Crew", DataType.String);
      component.spreadsheet.viewState.columns.push(col);
      const laborColIndex = component.spreadsheet.viewState.columns.findIndex((col) => col.fieldDisplayName === "Labor Crew");
      component.viewState.setSelectionToCell(0, laborColIndex);

      const chooseCrewComponent = { state: jest.fn(), showSelectedValues: jest.fn() } as any;
      const stateInit = jest.fn();
      chooseCrewComponent.state.init = stateInit;
      component.chooseCrewComponent = chooseCrewComponent;

      //test init choose crew dialog
      component.gridCellDblClicked({"event": new MouseEvent("dblclick"), "rowIndex": 0, "columnIndex": laborColIndex});
      expect(item.costItemsByCode["Labor"].code).toBeFalsy();
      expect(item.costItemsByCode["Labor"].rateTableDatabaseId).toBeFalsy();
      expect(item.costItemsByCode["Labor"].rateTableName).toBeFalsy();
      expect(item.costItemsByCode["Labor"].rateTableColumnName).toBeFalsy();

      // TODO: Fix ChooseCrewComponent state set up
      //set up the selections in the ChooseCrew dialog
      // component.chooseCrewComponent.state.setSelectedDatabase(component.chooseCrewComponent.state.allDatabases[0]);
      // component.chooseCrewComponent.state.setSelectedCrew(component.chooseCrewComponent.state.crews[0]);
      // component.chooseCrewComponent.state.setSelectedRateTable(component.chooseCrewComponent.state.rateTables[0]);
      // component.chooseCrewComponent.state.setSelectedColumn(component.chooseCrewComponent.state.selectedRateTable.baseRateColumns[0]);

      // component.assignChosenCrew();
      // expect(item.costItemsByCode["Labor"].code).toBeTruthy();
      // expect(item.costItemsByCode["Labor"].rateTableDatabaseId).toBeTruthy();
      // expect(item.costItemsByCode["Labor"].rateTableName).toBeTruthy();
      // expect(item.costItemsByCode["Labor"].rateTableColumnName).toBeTruthy();
    });
  });

  describe('wbsTypeOrHierarchyNameChanged', () => {
    it('should display updated sorting chips when the selected wbs view name is updated', () => {
      let wbsType = { code: '1', id: 'id', isOnline: false, name: 'wbs' } as WbsType;
      wbsType.wbsItems = new RepositoryById<WbsItem>();
      wbsType.wbsItems.add(new WbsItem('est-id', 'wbsitem-id', '', 'item 1'));
      component.estimate = new Estimate('test', 'test');
      const wbsHierarchy = new WbsHierarchy(component.estimate.id, 'id', 'name', 'wt-code', [wbsType]);
      component.estimate.wbsHierarchies.add(wbsHierarchy);
      wbsType.id = '1';
      component.estimate.wbsTypes.add(wbsType);

      let viewInfo = new ViewInfo();
      viewInfo.id = 'wt-code';
      viewInfo.name = 'new wbs view';
      let viewSortInfo = new ViewSortInfo(component.estimateItemRecTypeId, 'wbsItemsByCode.1.1', 'wbs: level 1', 1);
      viewInfo.sorts.push(viewSortInfo);

      let chipInfo = new ViewInfo();
      chipInfo.id = 'wt-code';
      chipInfo.name = 'new wbs view';
      let chipSortInfo = new ViewSortInfo(component.estimateItemRecTypeId, 'wbs not in sync', 'wbs: level 1', 1);

      let chipSortInfos: ViewSortInfo[] = [];
      chipSortInfos.push(chipSortInfo);

      component.chipHelper.allViewSortInfo = chipSortInfos;

      component.selectedEstimateViewId = viewInfo.id;

      jest.spyOn(component.transition.defaultTwineViews, 'createTotalsByWbsView').mockReturnValue(viewInfo);
      let fieldDisplayNameChangedSpy = jest.spyOn(component.transition, 'fieldDisplayNameChanged');
      let setEstimateItemFieldInfoDisplayCategories = jest.spyOn(component, 'setEstimateItemFieldInfoDisplayCategories');

      const newWbsName = 'wbs: level 1';

      component.wbsTypeOrHierarchyNameChanged(wbsHierarchy.id, newWbsName);

      expect(fieldDisplayNameChangedSpy).toHaveBeenCalledWith(TypeId.EstimateItem);
      expect(setEstimateItemFieldInfoDisplayCategories).toHaveBeenCalled();
    });
  });

  describe('onKeyUpGridOptions', () => {
    it('should onKeyUpGridOptions', () => {
      let event1 = { key: KeyboardEventKey.Enter } as KeyboardEvent;
      let event2 = { key: KeyboardEventKey.Escape } as KeyboardEvent;

      component.onKeyUpGridOptions(event1);
      component.onKeyUpGridOptions(event2);
      component.showGridOptions();
      component.closeGridOptionsModal(undefined);
      component.closeGridOptionsModal(new GridOptions());
      component.closeTableModal(undefined);
      component.closeTableModal({});

    });
  });

  describe('showGridOptions', () => {
    it('should showGridOptions and get undefined settings', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spySettings = jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of(undefined));
      const spyModal = jest.spyOn(component.gridOptionsModal, 'show');

      component.showGridOptions();
      expect(spySettings).toHaveBeenCalled();
      expect(spyModal).toHaveBeenCalled();
      expect(component.gridOptionsPopup.gridOptions.rowHeight).toBe(RowHeight.medium); // default value
    });

    it('should showGridOptions and get defined settings', () => {
      const gridOptions = new GridOptions();
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spySettings = jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of(gridOptions));
      const spyModal = jest.spyOn(component.gridOptionsModal, 'show');

      gridOptions.rowHeight = RowHeight.thin;
      component.showGridOptions();
      expect(spySettings).toHaveBeenCalled();
      expect(spyModal).toHaveBeenCalled();
      expect(component.gridOptionsPopup.gridOptions.rowHeight).toBe(RowHeight.thin);
    });

  });

  describe('closeGridOptionsModal', () => {
    it('should closeGridOptionsModal and save settings if not cancelled', () => {
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, 'setSettingByKeys');
      component.closeGridOptionsModal(undefined);
      expect(spy).toHaveBeenCalledTimes(0);
      component.closeGridOptionsModal(new GridOptions());
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('takeoffQuantityChange', () => {
    it('should onAdd/onSubtract', () => {

      const item = new EstimateItem('1', '3');
      item.takeoffQuantity = 5;
      item.takeoffUnit = 'acre';
      component.setTakeoffCalculatorEstimateItem(item);

      component.takeoffQuantityChange.onAddToQuantity(undefined);
      component.takeoffQuantityChange.onSubtractFromQuantity(undefined);
      component.takeoffQuantityChange.onUpdateQuantity(undefined);

      const resultValue = new TakeoffCalculatorResult();
      resultValue.formulaResults = [ {value: 11, name: "", id: "", unit: "acre"}];
      resultValue.values = [ {value: 11, name: "Area", unit: "acre", valueName: "", drawingId: undefined, annotationId: undefined}];

      component.takeoffQuantityChange.onAddToQuantity(resultValue);
      component.takeoffQuantityChange.onSubtractFromQuantity(resultValue);
      component.takeoffQuantityChange.onUpdateQuantity(resultValue);
      component.takeoffQuantityChange.onReplacePass(resultValue);
      component.takeoffQuantityChange.onRemovePass(resultValue);

      component.onShowPassReview(undefined);
      component.onShowPassReview(new Pass());

    });
  });

  describe('isTakeoffView', () => {
    it('should return true when view key is Takeoff and false otherwise', () => {
      expect(component.isTakeoffView(undefined)).toBe(false);

      const viewInfo = new ViewInfo();
      expect(component.isTakeoffView(viewInfo)).toBe(false);

      viewInfo.key = ViewInfoKeys.Takeoff;
      expect(component.isTakeoffView(viewInfo)).toBe(true);
    });
  });

  describe('isTotalsPageView', () => {
    it('should return true when view key is TotalsPage and false otherwise', () => {
      expect(component.isTotalsPageView(undefined)).toBe(false);

      const viewInfo = new ViewInfo();
      expect(component.isTotalsPageView(viewInfo)).toBe(false);

      viewInfo.key = ViewInfoKeys.TotalsPage;
      expect(component.isTotalsPageView(viewInfo)).toBe(true);
    });
  });


  describe('isSortingViewDisabled', () => {
    it('should be disabled when view is Takeoff or TotalsPage and enabled otherwise', () => {
      const viewState = TestBed.inject(ViewState);
      const viewInfo = new ViewInfo();
      const spy = jest.spyOn(viewState, 'getViewInfo');
      spy.mockReturnValue(viewInfo);

      expect(component.isSortingViewDisabled).toBe(false);

      viewInfo.key = ViewInfoKeys.Takeoff;
      expect(component.isSortingViewDisabled).toBe(true);

      viewInfo.key = ViewInfoKeys.TotalsPage;
      expect(component.isSortingViewDisabled).toBe(true);
    });
  });


  describe('isFilteringViewDisabled', () => {
    it('should be disabled when view is Takeoff or TotalsPage and enabled otherwise', () => {
      const viewState = TestBed.inject(ViewState);
      const viewInfo = new ViewInfo();
      const spy = jest.spyOn(viewState, 'getViewInfo');
      spy.mockReturnValue(viewInfo);

      expect(component.isFilteringViewDisabled).toBe(false);

      viewInfo.key = ViewInfoKeys.Takeoff;
      expect(component.isFilteringViewDisabled).toBe(true);

      viewInfo.key = ViewInfoKeys.TotalsPage;
      expect(component.isFilteringViewDisabled).toBe(true);
    });
  });

  describe('filteringViewDisabledEmptyStateData', () => {
    it('should return empty state data for Takeoff and TotalsPage views and undefined for other views', () => {
      const viewState = TestBed.inject(ViewState);
      const viewInfo = new ViewInfo();
      const spy = jest.spyOn(viewState, 'getViewInfo');
      spy.mockReturnValue(viewInfo);

      let emptyState = component.filteringViewDisabledEmptyStateData;

      expect(emptyState).toBeUndefined();

      viewInfo.key = ViewInfoKeys.Takeoff;
      emptyState = component.filteringViewDisabledEmptyStateData;

      expect(emptyState.innerText).toBeDefined();

      viewInfo.key = ViewInfoKeys.TotalsPage;
      emptyState = component.filteringViewDisabledEmptyStateData;

      expect(emptyState.innerText).toBeDefined();

      viewInfo.key = "";
      emptyState = component.filteringViewDisabledEmptyStateData;

      expect(emptyState).toBeUndefined();
    });
  });

  describe('sortingViewDisabledEmptyStateData', () => {
    it('should return empty state data for Takeoff and TotalsPage views and undefined for other views', () => {
      const viewState = TestBed.inject(ViewState);
      const viewInfo = new ViewInfo();
      const spy = jest.spyOn(viewState, 'getViewInfo');
      spy.mockReturnValue(viewInfo);

      let emptyState = component.sortingViewDisabledEmptyStateData;

      expect(emptyState).toBeUndefined();

      viewInfo.key = ViewInfoKeys.Takeoff;
      emptyState = component.sortingViewDisabledEmptyStateData;

      expect(emptyState.innerText).toBeDefined();

      viewInfo.key = ViewInfoKeys.TotalsPage;
      emptyState = component.sortingViewDisabledEmptyStateData;

      expect(emptyState.innerText).toBeDefined();

      viewInfo.key = "";
      emptyState = component.sortingViewDisabledEmptyStateData;

      expect(emptyState).toBeUndefined();
    });
  });

  describe('defaultFieldDisplayName', () => {
    it('should return default field display name by wbsHierarchy and field names', () => {
      const wbsHierachyName = 'WBS 1';
      const fieldName = 'Level 1';
      const expectedFieldDisplayName = wbsHierachyName + ": " + fieldName;

      expect(WbsType.defaultFieldDisplayName(wbsHierachyName, fieldName)).toBe(expectedFieldDisplayName);
    });
  });

  describe('updateEstimate', () => {
    it('should send message to windows and update estimates store and generate history when Estimate name changes', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);

      const mockData = { fieldName: 'name', oldValue: 'Est 1' };
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const updateEstimateSpy = jest.spyOn(estimatesFacade, 'updateEstimate');
      const updateItemSpy = jest.spyOn(component.estimateDataAccess, 'updateItem');
      const receiveChangeSpy = jest.spyOn(component.changeHelper, 'receiveChange');

      const mockEstimateDto = <MEPEstimateDto>{ id: '1234', name: 'Est 1' };
      const mockEstimate = new MEPEstimate(mockEstimateDto);

      component.estimate.mepEstimate = mockEstimate;
      component.updateEstimate(mockData);

      expect(updateItemSpy).toHaveBeenCalled();
      expect(receiveChangeSpy).toHaveBeenCalled();

      expect(multiWindowManager.sendMessageToChild).toHaveBeenCalledWith('renameEstimate', { estimate: mockEstimate.mepEstimateDto });
      expect(updateEstimateSpy).toHaveBeenCalledWith(mockEstimate.mepEstimateDto);
    });
  });


  describe('updateEstimateInfo', () => {
    it('should update the item when updateEstimateInfo called, and also refresh the grid if field is jobSize or jobUnit', () => {
      const mockDataCode = { fieldName: 'sections.jobEstimate.jobCode', oldValue: 'myCode1' };
      const mockDataProjUnit = { fieldName: component.fieldNameForJobUnit, oldValue: 'sqyd' };
      const mockDataProjSize = { fieldName: component.fieldNameForJobSize, oldValue: 10 };
      const updateSpy = jest.spyOn(component.estimateDataAccess, 'updateItem');
      const refreshSpy = jest.spyOn(component.viewState, 'invalidateGrid');

      component.updateEstimateInfo(mockDataCode);

      expect(updateSpy).toHaveBeenCalled();
      expect(refreshSpy).toHaveBeenCalledTimes(0);

      component.updateEstimateInfo(mockDataProjUnit);
      expect(refreshSpy).toHaveBeenCalledTimes(1);

      component.updateEstimateInfo(mockDataProjSize);
      expect(refreshSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('canvas tab opening spinner', () => {
    it('should show spinner when canvas tab is opening according to the estimates store', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimatesFacade, 'isCanvasTabOpening$', 'get').mockReturnValue(of(true));

      fixture = TestBed.createComponent(EstimateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.spinnerLoading()).toBe(true);
    });
  });

  describe('hideItemExplorer', () => {
    it('should send message to child and close dialog when hideItemExplorer is called with an estimate item', () => {
      const multiWindowManager = TestBed.inject(MultiWindowManager);
      const estimateItem = new EstimateItem("estid", "estItemId");

      component.hideItemExplorer(undefined);
      expect(multiWindowManager.sendMessageToChild).not.toHaveBeenCalled();

      component.hideItemExplorer(estimateItem);
      expect(multiWindowManager.sendMessageToChild).toHaveBeenCalled();
    });
  });

  describe('executeCommand', () => {
    it('should executeCommand', () => {
      const spy = jest.spyOn(component.estimateCommands, 'executeCommand');
      component.executeCommand(SpreadsheetRowCellCommandNames.Refresh);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.Refresh, undefined);
    });
  });

  describe('queryCommand', () => {
    it('should queryCommand', () => {
      const spy = jest.spyOn(component.estimateCommands, 'queryCommand');
      component.queryCommand(SpreadsheetRowCellCommandNames.Refresh);
      expect(spy).toHaveBeenCalledWith(SpreadsheetRowCellCommandNames.Refresh, false);
    });
  });

  describe('showChooseWbsItemDialog', () => {
    it('should showChooseWbsItemDialog', () => {
      const spy = jest.spyOn(component.estimateCommands, 'executeCommand');
      component.showChooseWbsItemDialog();
      expect(spy).toHaveBeenCalledWith(EstimateItemCommandNames.ChooseWbsItem, undefined);
    });
  });

  describe('gridClipboardChanged', () => {
    it('should gridClipboardChanged', () => {
      const spy = jest.spyOn(component, 'spreadSheetClipboardChanged');
      component.gridClipboardChanged();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('gridCommandKeyPressed', () => {
    it('should gridCommandKeyPressed', () => {
      const event = { key: KeyboardEventKey.Enter } as KeyboardEvent
      const spy = jest.spyOn(component.estimateCommands, 'gridCommandKeyPressed');
      component.gridCommandKeyPressed(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('findTextOnKeyDown', () => {
    it('should findTextOnKeyDown FindNext', () => {
      const event = { key: KeyboardEventKey.Enter, shiftKey: false, stopPropagation: () =>{} , preventDefault: () =>{} } as KeyboardEvent
      const spy = jest.spyOn(component.estimateCommands, 'executeCommand');
      component.findTextOnKeyDown(event);
      expect(spy).toHaveBeenCalledWith(FindCommandNames.FindNext, undefined);
    });
  });

  describe('findTextOnKeyDown', () => {
    it('should findTextOnKeyDown FindPrevious', () => {
      const event = { key: KeyboardEventKey.Enter, shiftKey: true, stopPropagation: () =>{} , preventDefault: () =>{} } as KeyboardEvent
      const spy = jest.spyOn(component.estimateCommands, 'executeCommand');
      component.findTextOnKeyDown(event);
      expect(spy).toHaveBeenCalledWith(FindCommandNames.FindPrevious, undefined);
    });
  });

  describe('findTextInputEscaped', () => {
    it('should findTextInputEscaped', () => {
      component.findState.findIsExpanded = true;
      component.findTextInputEscaped();
      expect(component.findState.findIsExpanded).toBe(false);
    });
  });

  describe('requestFocusOnFirstVariable', () => {
    it('should set focusFirstVariable on takeoffCalculator when requestFocusOnFirstVariable is true', fakeAsync(() => {
      setupGrid(component);
      setupRows(1, component);

      component.takeoffCalculator = { focusFirstVariable: jest.fn() } as any;
      component['requestFocusOnFirstVariable'] = true;

      const estimateItems: EstimateItem[] = [];
      const estimateItem = new EstimateItem(component.estimate, '1');
      estimateItem.description = 'Test Item';
      estimateItems.push(estimateItem);

      component.processEstItems(estimateItems);

      tick(1000);

      expect(component.takeoffCalculator.focusFirstVariable).toBe(true);
      expect(component['requestFocusOnFirstVariable']).toBe(false);
    }));

    it('should not set focusFirstVariable on takeoffCalculatore', fakeAsync(() => {
      setupGrid(component);
      setupRows(1, component);

      component['requestFocusOnFirstVariable'] = true;

      const estimateItems: EstimateItem[] = [];
      const estimateItem = new EstimateItem(component.estimate, '1');
      estimateItem.description = 'Test Item';
      estimateItems.push(estimateItem);

      component.processEstItems(estimateItems);

      tick(1000);

      expect(component['requestFocusOnFirstVariable']).toBe(false);
    }));
  });

  describe('spreadSheetSelectionChanged', () => {
    describe('executeLoadHistoryFromService', () => {
      let estimateItemHistoryService: any;

      beforeEach(() => {
        estimateItemHistoryService = TestBed.inject(EstimateItemHistoryService);

        setupGrid(component);
        component.selectedPanelToolbarName = PtbItemNames.changeHistory;
      });

      it('should call getItemsHistory when change history panel is open and selection changes', fakeAsync(() => {
        const estimateItems = setupRows(2, component);

        jest.spyOn(component.changeHelper, 'containsChangesForId').mockReturnValue(false);

        const mockDto = new TrackableChangeDto();
        mockDto.id = 'change1';
        mockDto.idOfRecord = estimateItems[0].id;
        mockDto.typeIdOfRecord = 'EstimateItem';
        mockDto.changeType = ChangeType.Update;
        mockDto.changeTypeName = 'Update';
        mockDto.changeMethod = ChangeMethod.Edit;
        mockDto.baseItemId = estimateItems[0].id;
        mockDto.baseChangeFieldName = 'description';
        mockDto.timeStamp = new Date();
        mockDto.userId = 'user1';
        mockDto.userName = 'Test User';
        mockDto.fromValues = { description: 'Old' };
        mockDto.toValues = { description: 'New' };

        const serviceSpy = jest.spyOn(estimateItemHistoryService, 'getItemsHistory').mockReturnValue(of([mockDto]));

        component.spreadSheetSelectionChanged();

        // Trigger history loading
        tick(100);

        expect(component.changeHelper.isLoading).toBe(true);

        // Wait for debounce time
        tick(400);

        // Verify getItemsHistory was called
        expect(serviceSpy).toHaveBeenCalled();
        expect(component.changeHelper.isLoading).toBe(false);
      }));

      it('should should skip loading if all items already have changes', fakeAsync(() => {
        setupRows(2, component);

        jest.spyOn(component.changeHelper, 'containsChangesForId').mockReturnValue(true);

        const mockDto = new TrackableChangeDto();
        const serviceSpy = jest.spyOn(estimateItemHistoryService, 'getItemsHistory').mockReturnValue(of([mockDto]));

        component.spreadSheetSelectionChanged();

        // Wait for debounce time
        tick(500);

        expect(serviceSpy).not.toHaveBeenCalled();
        expect(component.changeHelper.isLoading).toBe(false);
      }));

      it('should load history for missing items only', fakeAsync(() => {
        const estimateItems = setupRows(3, component);
        component.viewState.setSelectionToRowsByIndexes([0, 1, 2]);

        jest.spyOn(component.changeHelper, 'containsChangesForId').mockImplementation((id: string) => {
          return id === estimateItems[0].id; // item1 already has changes
        });

        const mockDto1 = new TrackableChangeDto();
        mockDto1.id = 'change1';
        mockDto1.idOfRecord = estimateItems[1].id; // ei2
        mockDto1.typeIdOfRecord = 'EstimateItem';
        mockDto1.changeType = ChangeType.Update;
        mockDto1.changeTypeName = 'Update';
        mockDto1.changeMethod = ChangeMethod.Edit;
        mockDto1.baseItemId = estimateItems[1].id;
        mockDto1.baseChangeFieldName = 'description';
        mockDto1.timeStamp = new Date();
        mockDto1.userId = 'user1';
        mockDto1.userName = 'Test User';
        mockDto1.fromValues = { description: 'Old' };
        mockDto1.toValues = { description: 'New' };

        const mockDto2 = new TrackableChangeDto();
        mockDto2.id = 'change2';
        mockDto2.idOfRecord = estimateItems[2].id;
        mockDto2.typeIdOfRecord = 'EstimateItem';
        mockDto2.changeType = ChangeType.Update;
        mockDto2.changeTypeName = 'Update';
        mockDto2.changeMethod = ChangeMethod.Edit;
        mockDto2.baseItemId = estimateItems[2].id;
        mockDto2.baseChangeFieldName = 'quantity';
        mockDto2.timeStamp = new Date();
        mockDto2.userId = 'user1';
        mockDto2.userName = 'Test User';
        mockDto2.fromValues = { quantity: 1 };
        mockDto2.toValues = { quantity: 5 };

        const mockDtos = [mockDto1, mockDto2];
        jest.spyOn(estimateItemHistoryService, 'getItemsHistory').mockReturnValue(of(mockDtos));
        const receiveSpy = jest.spyOn(component.changeHelper, 'receiveTrackableChanges');

        component.spreadSheetSelectionChanged();
        tick(500);

        expect(estimateItemHistoryService.getItemsHistory).toHaveBeenCalledWith(['ei2', 'ei3', component.estimate.id]);
        expect(receiveSpy).toHaveBeenCalledWith(component.estimate, mockDtos);
        expect(component.changeHelper.isLoading).toBe(false);
      }));


      it('should handle service error gracefully', fakeAsync(() => {
        setupRows(2, component)

        jest.spyOn(component.changeHelper, 'containsChangesForId').mockReturnValue(false);
        jest.spyOn(estimateItemHistoryService, 'getItemsHistory').mockReturnValue(throwError(() => new Error('Service error')));

        const snackbarService = TestBed.inject(SnackbarService);
        const snackbarSpy = jest.spyOn(snackbarService, 'show');

        component.spreadSheetSelectionChanged();
        tick(500);

        expect(component.changeHelper.isLoading).toBe(false);
        expect(snackbarSpy).toHaveBeenCalled();
      }));
    });
  });

  describe('onViewMenu', () => {
    it('should invoke Pin command', () => {
      const view = new ViewInfo('typeid', "pinname");
      view.id = "idtopin";
      view.type = "typepin" as ViewInfoType;
      const alreadyPinned = [{ id: "id", name: "already", type: "type"}];

      jest.spyOn(component.viewState, 'getViewInfo').mockReturnValue(view);
      jest.spyOn(component.viewInfoLoader, 'getPinnedViews').mockReturnValue(of(alreadyPinned));
      const spySave = jest.spyOn(component.viewInfoLoader, 'savePinnedViews');

      component.onViewMenu(MoreKeys.Pin);

      expect(spySave).toHaveBeenCalledWith([{ id: "id", name: "already", type: "type"}, { id: "idtopin", name: "pinname", type: "typepin"}]);
    });

    it('should invoke UnPin command', () => {
      const view = new ViewInfo('typeid', "pinname");
      view.id = "idtopin";
      view.type = "typepin" as ViewInfoType;
      const alreadyPinned = [{ id: "idtopin", name: "pinname", type: "typepin"}, { id: "id", name: "already", type: "type"} ];

      jest.spyOn(component.viewState, 'getViewInfo').mockReturnValue(view);
      jest.spyOn(component.viewInfoLoader, 'getPinnedViews').mockReturnValue(of(alreadyPinned));
      const spySave = jest.spyOn(component.viewInfoLoader, 'savePinnedViews');

      component.onViewMenu(MoreKeys.UnPin);

      expect(spySave).toHaveBeenCalledWith([{ id: "id", name: "already", type: "type"}]);
    });

  });

  describe('totals page view helpers', () => {
    it('should build tabular conditions that exclude the ledger row types (InSetOfValues + not)', () => {
      const conditions = EstimateComponent.getTabularTotalsPageConditions();

      expect(conditions.length).toBe(1);
      const cond = conditions[0];
      expect(cond instanceof ViewConditionInfo).toBe(true);
      expect(cond.fieldName).toBe(TotalsPageRowItem.nameof('type'));
      expect(cond.criteria).toBe(ConditionCriteria.InSetOfValues);
      expect(cond.not).toBe(true);
      expect(cond.setOfValues).toContain(TotalsPageRowItemType.LedgerCostType);
      expect(cond.setOfValues).toContain(TotalsPageRowItemType.LedgerSpacer);
    });

    it('should build ledger conditions that exclude the tabular row types (InSetOfValues + not)', () => {
      const conditions = EstimateComponent.getLedgerTotalsPageConditions();

      expect(conditions.length).toBe(1);
      const cond = conditions[0];
      expect(cond.criteria).toBe(ConditionCriteria.InSetOfValues);
      expect(cond.not).toBe(true);
      expect(cond.setOfValues).toEqual(
        expect.arrayContaining([
          TotalsPageRowItemType.TabularPercentOfNetCosts,
          TotalsPageRowItemType.TabularPercentOfGrandCosts,
          TotalsPageRowItemType.TabularNetCostsPerUnit,
          TotalsPageRowItemType.TabularGrandCostsPerUnit,
          TotalsPageRowItemType.TabularHours,
          TotalsPageRowItemType.TabularSpacer,
        ])
      );
    });

    it('should hide the calculated hours column from the tabular insert-column chooser', () => {
      const names = component.getTabularTotalsPageNonInsertableFieldInfoNames();

      expect(names).toEqual([
        TotalsPageRowItem.nameof('calculatedTotals') + '.quantity',
        TotalsPageRowItem.nameof('percent'),
      ]);
    });

    it('should hide the per-cost-type total columns from the ledger insert-column chooser', () => {
      const costType = new CostType(component.estimate, 'ctMatId', 'Material', 'MAT', CostCategory.Material);
      component.estimate.costTypes.add(costType);

      const names = component.getLedgerTotalsPageNonInsertableFieldInfoNames();

      expect(names).toContain(TotalsPageRowItem.nameof('calculatedTotalsByCostTypeCode') + '.MAT.total');
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});
