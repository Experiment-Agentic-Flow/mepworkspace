import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import {
  CustomPropertiesFacade,
  MergePropertiesFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  ConnectFileItem,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemDataSourceConfig } from './configuration/takeoff-item-data-source-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { BehaviorSubject, EMPTY, of, Subject, take } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  MergePropertiesDetail,
  MergePropertiesSourceType,
  OriginType,
  PsetDefinition,
  QuantityTakeoffItem,
  ArchitecturalItemTypes,
  IMergeTakeoffItemsPayload,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import DataSource from 'devextreme/data/data_source';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  MEPTemplateDirective,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { clearSelectedAnnotation, CORE_CONNECT_FILE_ITEM_ATTRIBUTES } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import {
  ActivePropertiesInfo,
  Model3D,
  PropertyInfo,
  PropertyOrigin,
  PropertyType,
} from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { provideMockStore } from '@ngrx/store/testing';
import { AnnotationsApi, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffGridsCoordinatorService } from '../../services/quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../../models/add-takeoff-workflow.enum';
import { QuantityTakeoffGridsNewRowManagementService } from '../../services/quantity-takeoff-grids-new-row-management.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MergeTakeoffItemsButtonComponent } from '../merge-takeoff-items/merge-takeoff-items-button/merge-takeoff-items-button.component';
import { MergePropertiesConflictModalComponent } from '../merge-properties-conflict-modal/merge-properties-conflict-modal.component';

jest.mock('jquery', () => {
  return {
    __esModule: true,
    $: jest.fn(),
    default: jest.fn(),
  };
});

jest.mock('exceljs', () => ({
  Workbook: jest.fn(),
}));

// jest.spyOn can't override this export directly - @angular/core's compiled output defines
// afterNextRender as non-configurable, so jest.mock is the only way to stub it ("Cannot
// redefine property: afterNextRender" otherwise). Every other export is passed through unchanged.
jest.mock('@angular/core', () => {
  const actualModule = jest.requireActual('@angular/core');
  return {
    ...actualModule,
    afterNextRender: (callback: () => void) => callback(),
  };
});

let fixture: ComponentFixture<TakeoffItemGridComponent>;
let component: TakeoffItemGridComponent;
let gridConfig: jest.Mocked<Partial<TakeoffItemGridConfig>>;
let translocoService: jest.Mocked<Partial<TranslocoService>>;
let quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>> & {
  selectedRows: jest.MockedFunction<() => ConnectFileItem[]>;
};
let toastService: jest.Mocked<Partial<MepToastService>>;
let dialogService: jest.Mocked<Partial<MepDialogService>>;
let mepGridViewsApiService: Partial<GridViewsApi>;
let isGridEditedSignal = signal(false);
let isApplicationSettingsGroupExists$Subject: Subject<boolean>;
let selectedView$Subject: Subject<View>;
let isGridViewUpdated$Subject: Subject<boolean>;
let updateGridViewSuccessEvent$Subject: Subject<any>;
let estimatesApi: jest.Mocked<Partial<EstimatesApi>>;
let modelsFacade: jest.Mocked<Partial<ModelsFacade>>;
let quantityTakeoffServiceMock: jest.Mocked<QuantityTakeoffService>;
let modelsApi: jest.Mocked<Partial<ModelsApi>>;
let sharedGraphicalTakeoffApi: jest.Mocked<SharedGraphicalTakeoffApi>;
let cancelRunSuccessSubject = new Subject<any>();
let annotationsApi: jest.Mocked<Partial<AnnotationsApi>>;
let canvasManager: jest.Mocked<Partial<CanvasManager>>;
let drawingsApi: DrawingsApi;
let featureFlagsApi: jest.Mocked<FeatureFlagsApi>;
let customPropertiesFacade: CustomPropertiesFacade;
let mergePropertiesFacade: MergePropertiesFacade;

describe(TakeoffItemGridComponent.name, () => {
  beforeEach(async () => {
    // Reset implementations AND call history to ensure full isolation between tests.
    // All mock return values and implementations are re-armed below in this same beforeEach,
    // so no mock will silently return undefined after the reset.
    jest.resetAllMocks();

    gridConfig = {
      initializeConfigurations: jest.fn(),
      getDataSourceConfiguration: jest.fn(),
      validateGridEditEvent: jest.fn(),
      getPropertiesColumnConfiguration: jest
        .fn()
        .mockImplementation((value) => ({ dataField: value, name: value }) as MEPColumnOptions),
      getCustomPropertyColumnConfig: jest
        .fn()
        .mockImplementation((column: any) => ({ dataField: column.id, name: column.id }) as MEPColumnOptions),
      getAllApplicableColumns: jest.fn().mockImplementation(() => []),
      getCustomCellDisplayValue: jest.fn(),
      validEditOperations: [
        ValidEditOperations.filtering,
        ValidEditOperations.orderChange,
        ValidEditOperations.resizing,
        ValidEditOperations.sorting,
      ],
      updateActivePropertiesInModelsList: jest.fn(),
      quantityTakeoffItemDetailColumns: [],
      options: {
        columns: [],
        paging: {},
        editing: {},
        sorting: {},
        selection: {},
        stateStoring: {},
        toolbarOptions: {},
        filterRow: {},
      } as MEPGridOptions,
    };
    translocoService = { translate: jest.fn() };
    quantityTakeoffManagerFacade = {
      loadTakeoffManager$: new Subject<any>(),
      takeoffManagerLoadedSuccess$: new Subject<any>(),
      connectModelsDataProcessed$: new Subject<boolean>(),
      addTakeoffEntryResponse$: new Subject<{
        isSuccess: boolean;
      }>(),
      deleteTakeoffEntriesResponse$: new Subject<{
        isSuccess: boolean;
      }>(),
      resetProperty$: new Subject<any>(),
      resetPropertyResponse$: new Subject<{ isSuccess: boolean }>(),
      rowsSelected: jest.fn(),
      clearRowsSelection: jest.fn(),
      setCurrentGridState: jest.fn(),
      isDrawingSelected$: new Subject<boolean>(),
      clearRowsSelection$: new Subject<any>(),
      selectedRows$: new Subject<QuantityTakeoffItem[]>(),
      selectedRows: jest.fn((): ConnectFileItem[] => []).mockReturnValue([]),
      set3DView: jest.fn(),
      processModelUpdates: jest.fn(),
      setFieldsToProject: jest.fn(),
      addTakeoffEntry: jest.fn(),
      deleteTakeoffEntries: jest.fn(),
    } as any;
    quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn().mockReturnValue(of([])),
      getActiveProperties: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    sharedGraphicalTakeoffApi = {
      cancelRunSuccess$: cancelRunSuccessSubject.asObservable(),
      startTakeoff: jest.fn(),
      takeoffInProgressQty: signal(undefined),
      cancelRun: jest.fn(),
    } as any;
    annotationsApi = {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      persistGroups: jest.fn(),
      resetCurrentAnnotationGroup: jest.fn(),
      discardPendingAnnotationGroups: jest.fn(),
      setPendingAnnotationGroups: jest.fn(),
      loadAnnotationsForDrawing: jest.fn(),
      reloadAnnotationGroups: jest.fn(),
    } as any;
    canvasManager = {
      hideAnnotationsByTakeoffIdsOnCanvas: jest.fn(),
      cancelRun: jest.fn(),
    } as any; // Use 'as any' to avoid type errors since we're not implementing the full interface
    modelsFacade = {
      models$: of([
        {
          id: 'modelID',
          estimateId: '',
          customerId: 'CustomerId',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          activeVersion: {
            connectVersionId: '1',
            connectFileId: '',
            name: '3D Model File Name',
            versionNumber: 1,
            isModelConverted: false,
            uploadedAt: '',
            thumbnailPath: '',
          },
          versions: [],
        },
      ]),
    } as any;
    modelsApi = {
      updateModels: jest.fn(),
    };
    toastService = {
      success: jest.fn(),
      error: jest.fn(),
    };
    dialogService = {
      customDialog: jest.fn(),
    };
    isGridEditedSignal = signal(false);
    isApplicationSettingsGroupExists$Subject = new Subject<boolean>();
    selectedView$Subject = new Subject<View>();
    isGridViewUpdated$Subject = new Subject<boolean>();
    updateGridViewSuccessEvent$Subject = new Subject<any>();
    mepGridViewsApiService = {
      setDefaultView: jest.fn(),
      setSelectedView: jest.fn(),
      updateGridView: jest.fn(),
      getAllGridViews: jest.fn(),
      isApplicationSettingsGroupExists$: jest
        .fn()
        .mockReturnValue(isApplicationSettingsGroupExists$Subject.asObservable()),
      selectedView$: jest.fn().mockReturnValue(selectedView$Subject.asObservable()),
      isGridViewUpdated$: jest.fn().mockReturnValue(isGridViewUpdated$Subject.asObservable()),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      isGridEdited: isGridEditedSignal,
      setGridEdited: jest.fn((isEdited: boolean) => isGridEditedSignal.set(isEdited)),
      updateGridViewSuccessEvent$: jest.fn().mockReturnValue(updateGridViewSuccessEvent$Subject.asObservable()),
    };
    estimatesApi = { selectedEstimate$: new Subject<Estimate>() };

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: EMPTY,
    });

    customPropertiesFacade = MockService(CustomPropertiesFacade, {
      customProperties: signal([]),
      saveCustomPropertiesSuccess$: EMPTY,
      saveCustomPropertiesFailure$: EMPTY,
      saveCustomProperties: jest.fn(),
    });

    mergePropertiesFacade = MockService(MergePropertiesFacade, {
      mergedProperties: signal([]),
      saveMergedPropertySuccess$: EMPTY,
      saveMergedPropertyFailure$: EMPTY,
      saveMergedProperty: jest.fn(),
      checkMergePropertyConflictsSuccess$: EMPTY,
      checkMergePropertyConflictsFailure$: EMPTY,
      checkMergePropertyConflicts: jest.fn(),
    });

    const quantityTakeoffGridsCoordinatorService = MockService(QuantityTakeoffGridsCoordinatorService, {
      activeAddTakeoffWorkflow$: EMPTY,
    });

    const quantityTakeoffGridsNewRowManagementService = MockService(QuantityTakeoffGridsNewRowManagementService);

    await TestBed.configureTestingModule({
      imports: [CommonModule, DxPopupModule],
      declarations: [
        TakeoffItemGridComponent,
        MockComponent(MEPGridComponent),
        MockComponent(MergeTakeoffItemsButtonComponent),
        MockComponent(MergePropertiesConflictModalComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: MepDialogService, useValue: dialogService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: GridViewsApi, useValue: mepGridViewsApiService },
        { provide: MepToastService, useValue: toastService },
        { provide: TakeoffItemGridConfig, useValue: gridConfig },
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
        { provide: ModelsApi, useValue: modelsApi },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
        { provide: AnnotationsApi, useFactory: () => annotationsApi },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        { provide: QuantityTakeoffGridsCoordinatorService, useFactory: () => quantityTakeoffGridsCoordinatorService },
        {
          provide: QuantityTakeoffGridsNewRowManagementService,
          useFactory: () => quantityTakeoffGridsNewRowManagementService,
        },
        {
          provide: TakeoffItemDataSourceConfig,
          useFactory: () => MockService(TakeoffItemDataSourceConfig, { updateParentAfterElementChange: jest.fn() }),
        },
        {
          provide: FeatureFlagsApi,
          useValue: { getFlagStatus: jest.fn().mockReturnValue(() => false) },
        },
        { provide: CustomPropertiesFacade, useFactory: () => customPropertiesFacade },
        { provide: MergePropertiesFacade, useFactory: () => mergePropertiesFacade },
        provideMockStore({ initialState: {} }),
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(TakeoffItemGridComponent, {
        set: {
          providers: [
            {
              provide: QuantityTakeoffGridsCoordinatorService,
              useFactory: () => quantityTakeoffGridsCoordinatorService,
            },
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should set grid edited to false', () => {
      component.ngOnInit();

      expect(mepGridViewsApiService.setGridEdited).toHaveBeenCalledWith(false);
    });

    describe('initializeGridWithEstimateData', () => {
      const estimate = { id: 'Estimate' } as Estimate;
      const dataSource = {
        reload: jest.fn() as any,
        items: jest.fn().mockImplementation(() => []) as any,
      } as DataSource;
      beforeEach(() => {
        estimatesApi.selectedEstimate$ = of(estimate);
        gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
        gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

        // Mock the connectModelsDataProcessed$ observable
        (quantityTakeoffManagerFacade.connectModelsDataProcessed$ as Subject<boolean>) = new Subject<boolean>();

        quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

        // Manually set up the itemsGrid instance as it's a @ViewChild
        component.itemsGrid = {
          dxGrid: {
            instance: {
              on: jest.fn(),
              columnOption: jest.fn(),
              state: jest.fn(),
              getVisibleColumns: jest.fn().mockReturnValue([]),
              repaint: jest.fn(),
              deleteColumn: jest.fn(),
              addColumn: jest.fn(),
              closeEditCell: jest.fn(),
              // Mocking the nested instance for beginCustomLoading/endCustomLoading
              instance: jest.fn(() => ({
                beginCustomLoading: jest.fn(),
                endCustomLoading: jest.fn(),
              })),
              deselectAll: jest.fn(),
              getDataSource: jest.fn().mockReturnValue(dataSource),
            },
            _setOption: jest.fn(),
            dataSource: {
              reload: jest.fn(),
            },
          },
        } as unknown as MEPGridComponent;
      });

      it('should make a call to initialize grid configuration', async () => {
        // Create a promise that resolves when initializeDataSourceAfterModelProcessing is called
        const initializeDataSourceSpy = jest
          .spyOn(component as any, 'initializeDataSourceAfterModelProcessing')
          .mockResolvedValue(undefined);

        await component[`initializeGridWithEstimateData`]();

        expect(initializeDataSourceSpy).toHaveBeenCalled();
      });

      it('should make a call to configure data source for the grid', async () => {
        // Mock initializeDataSourceAfterModelProcessing to properly call getDataSourceConfiguration
        jest.spyOn(component as any, 'initializeDataSourceAfterModelProcessing').mockImplementation(async () => {
          // Simulate what the real method does when connectModelsDataProcessed$ emits true
          component.takeoffItems = gridConfig.getDataSourceConfiguration(estimate.id);
        });

        await component[`initializeGridWithEstimateData`]();

        expect(gridConfig.getDataSourceConfiguration).toHaveBeenCalledWith(estimate.id);
      });

      describe('models$ tap logic', () => {
        let modelsSubject: Subject<any>;
        beforeEach(() => {
          modelsSubject = new Subject<any>();
          modelsFacade.models$ = modelsSubject.asObservable();
          // Re-initialize subscriptions to use the new observable
          component['initializeSubscriptions']();
        });

        it('should call processModelUpdates with models if groupingDefinitionsChanged is true', () => {
          component.groupingDefinitionsChanged = true;
          const models = [
            { id: 'model1', activeVersion: { connectFileId: 'cf1', connectVersionId: 'v1' } },
            { id: 'model2', activeVersion: { connectFileId: 'cf2', connectVersionId: 'v2' } },
          ];

          modelsSubject.next(models);

          expect(quantityTakeoffManagerFacade.processModelUpdates).toHaveBeenCalledWith(models);
        });

        it('should not call processModelUpdates if groupingDefinitionsChanged is false', () => {
          component.groupingDefinitionsChanged = false;
          const models = [
            { id: 'model1', activeVersion: { connectFileId: 'cf1', connectVersionId: 'v1' } },
            { id: 'model2', activeVersion: { connectFileId: 'cf2', connectVersionId: 'v2' } },
          ];

          modelsSubject.next(models);

          expect(quantityTakeoffManagerFacade.processModelUpdates).not.toHaveBeenCalled();
        });
      });

      describe('default columns initialization when job has no 3D models', () => {
        let modelsSubject: Subject<Model3D[]>;

        beforeEach(() => {
          modelsSubject = new Subject<Model3D[]>();
          modelsFacade.models$ = modelsSubject.asObservable();
          component.activeColumnsList = [];
          component.inactiveColumnsList = [];
          component['initializeSubscriptions']();
        });

        it('should initialize the default active columns without calling getPsetDefinitions when there are no models', () => {
          gridConfig.getAllApplicableColumns.mockReturnValue([
            { dataField: 'itemDescription', caption: 'Item Description', name: 'itemDescription' },
            { dataField: 'itemType', caption: 'Item Type', name: 'itemType' },
            { dataField: 'origin', caption: 'Origin', name: 'origin' },
            { dataField: 'sourceFile', caption: 'Source File', name: 'sourceFile' },
            { dataField: 'count', caption: 'Count', name: 'count' },
          ] as MEPColumnOptions[]);

          modelsSubject.next([]);

          expect(quantityTakeoffServiceMock.getPsetDefinitions).not.toHaveBeenCalled();
          expect(component.activeColumnsList).toEqual([
            { id: 'itemDescription', name: 'Item Description', type: undefined },
            { id: 'itemType', name: 'Item Type', type: undefined },
            { id: 'origin', name: 'Origin', type: undefined },
            { id: 'sourceFile', name: 'Source File', type: undefined },
            { id: 'count', name: 'Count', type: PropertyType.Count },
          ]);
          expect(component.inactiveColumnsList).toEqual([]);
        });

        it('should not call processModelUpdates when there are no models even if groupingDefinitionsChanged is true', () => {
          component.groupingDefinitionsChanged = true;

          modelsSubject.next([]);

          expect(quantityTakeoffManagerFacade.processModelUpdates).not.toHaveBeenCalled();
        });
      });

      describe('convertModelPSetDefinitionsToPropertyInfos', () => {
        it('should convert the psetDefinitions to the PropertyInfo array', () => {
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcRectangleProfile',
                  propertyName: 'ProfileName',
                  propertyType: 5,
                },
                {
                  pSetName: 'IfcRectangleProfile',
                  propertyName: 'XDim',
                  propertyType: 0,
                },
              ],
            },
          ];
          const expectedResult = [
            {
              id: 'ProfileName,IfcRectangleProfile_model1',
              name: 'ProfileName',
              setName: 'IfcRectangleProfile',
              type: 5,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
            {
              id: 'XDim,IfcRectangleProfile_model1',
              name: 'XDim',
              setName: 'IfcRectangleProfile',
              type: 0,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
          ];
          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, {
            id: 'model1',
            activeVersion: { connectFileId: 'file-1', name: 'Model 1' },
          } as Model3D);

          expect(result).toEqual(expectedResult);
        });
        it('should return empty array if psetDefinitions is empty', () => {
          const psetDefinitions = [];

          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitions, null);

          expect(result).toEqual([]);
        });
        it('should return empty array if psetDefinitions is null or undefined', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: '1001', name: 'Model 1' } } as Model3D;

          // Test with null
          let result = (component as any).convertModelPSetDefinitionsToPropertyInfos(null, model);
          expect(result).toEqual([]);

          // Test with undefined
          result = (component as any).convertModelPSetDefinitionsToPropertyInfos(undefined, model);
          expect(result).toEqual([]);
        });
        it('should handle connect file definitions with no pSetDefinitions', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: 'file-2', name: 'Model 1' } } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [],
            },
            {
              connectFileId: 'file-2',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
              ],
            },
          ];

          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([
            {
              id: 'Material,IfcMaterial_model1',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
          ]);
        });
        it('should handle connect file definitions with undefined pSetDefinitions', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: 'file-1', name: 'Model 1' } } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: undefined,
            },
            {
              connectFileId: 'file-2',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
              ],
            },
          ];

          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([]);
        });

        it('should handle different property types (string and number)', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: 'file-1', name: 'Model 1' } } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
                {
                  pSetName: 'IfcDimensions',
                  propertyName: 'Width',
                  propertyType: PropertyType.IntValue,
                },
              ],
            },
          ];

          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([
            {
              id: 'Material,IfcMaterial_model1',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
            {
              id: 'Width,IfcDimensions_model1',
              name: 'Width',
              setName: 'IfcDimensions',
              type: PropertyType.IntValue,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
          ]);
        });
        it('should return empty array if psetDefinitionsForModel?.pSetDefinitions is empty', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: 'file-1', name: 'Model 1' } } as Model3D;
          const psetDefinitionsResponse: ConnectFilePsetDefinition[] = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [],
            },
          ];

          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([]);
        });
      });

      describe('convertModelPSetDefinitionsToPropertyInfosType', () => {
        it('should convert the psetDefinitions to the PropertyInfoType', () => {
          const model = { id: 'model1', activeVersion: { connectFileId: 'file-1', name: 'Model 1' } } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcRectangleProfile',
                  propertyName: 'ProfileName',
                  propertyType: 5,
                },
                {
                  pSetName: 'IfcRectangleProfile',
                  propertyName: 'XDim',
                  propertyType: 0,
                },
              ],
            },
          ];
          const expectedResult = [
            {
              id: 'ProfileName,IfcRectangleProfile_model1',
              name: 'ProfileName',
              setName: 'IfcRectangleProfile',
              type: 5,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
            {
              id: 'XDim,IfcRectangleProfile_model1',
              name: 'XDim',
              setName: 'IfcRectangleProfile',
              type: 0,
              modelName: 'Model 1',
              modelId: 'model1',
              propertyOrigin: PropertyOrigin.Model3D,
            },
          ];
          const result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual(expectedResult);
        });

        it('should return empty array if model is null or undefined', () => {
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              connectVersionId: '1',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
                {
                  pSetName: 'IfcDimensions',
                  propertyName: 'Width',
                  propertyType: PropertyType.IntValue,
                },
              ],
            },
          ];
          // Test with null
          let result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, null);
          expect(result).toEqual([]);

          // Test with undefined
          result = (component as any).convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, undefined);
          expect(result).toEqual([]);
        });
      });

      describe('connectModelsDataProcessed$', () => {
        it('should reload when connectModelsDataProcessed$ emits true', () => {
          component.groupingDefinitionsChanged = true;
          component.takeoffItems = { reload: jest.fn() } as any;
          const reloadSpy = jest.spyOn(component.takeoffItems, 'reload');

          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
          component['initializeSubscriptions']();

          expect(component.takeoffItems.reload).toHaveBeenCalled();
        });

        it('should not reload when connectModelsDataProcessed$ emits false', () => {
          component.groupingDefinitionsChanged = false;
          component.takeoffItems = { reload: jest.fn() } as any;

          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(false);
          component['initializeSubscriptions']();

          expect(component.takeoffItems.reload).not.toHaveBeenCalled();
        });
      });

      describe('Other tests', () => {
        beforeEach(async () => {
          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

          await component[`initializeGridWithEstimateData`]();

          component.itemsGrid = {
            dxGrid: {
              instance: {
                on: jest.fn() as any,
                columnOption: jest.fn() as any,
                state: jest.fn() as any,
                getVisibleColumns: jest.fn().mockImplementation(() => []) as any,
                repaint: jest.fn() as any,
                deleteColumn: jest.fn() as any,
                addColumn: jest.fn() as any,
                closeEditCell: jest.fn() as any,
                instance: jest.fn() as any,
                deselectAll: jest.fn() as any,
              },
              _setOption: jest.fn() as any,
              dataSource: {
                reload: jest.fn() as any,
              },
            },
          } as MEPGridComponent;
        });

        describe('onSelectionChanged', () => {
          it('should updated the selected row data on change', () => {
            const spy = jest.spyOn(component as any, `onSelectionChanged`);
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: ArchitecturalItemTypes.objectType,
              origin: OriginType.manual,
              estimateId: '1',
            };

            component.gridOptions.onSelectionChanged({
              currentSelectedRowKeys: ['1'],
              currentDeselectedRowKeys: [],
              selectedRowsData: [row],
            } as any);

            // this is just to test that the method being assigned is the component method
            expect(spy).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.rowsSelected).toHaveBeenCalledWith([row], null);
          });

          it('should select the row and update the selected row data on clicking non-editable cells and enable Delete icon', (done) => {
            const spy = jest.spyOn(component as any, `onSelectionChanged`);
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: ArchitecturalItemTypes.objectType,
              origin: OriginType.manual,
              estimateId: '1',
            };

            component.gridOptions.onSelectionChanged({
              currentSelectedRowKeys: ['1'],
              currentDeselectedRowKeys: [],
              selectedRowsData: [row],
            } as any);

            expect(spy).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.rowsSelected).toHaveBeenCalledWith([row], null);

            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<any>).next([row]);
          });

          describe('checkbox selection mode', () => {
            beforeEach(() => {});

            it('should call itemsSelected with isSelected:true for each currentSelectedRowKey', () => {
              const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
              const itemsSelectedSpy = jest.spyOn(coordinatorService, 'itemsSelected');

              component.gridOptions.onSelectionChanged({
                selectedRowsData: [],
                currentSelectedRowKeys: ['key-1', 'key-2'],
                currentDeselectedRowKeys: [],
              } as any);

              expect(itemsSelectedSpy).toHaveBeenCalledWith([
                { itemId: 'key-1', isSelected: true },
                { itemId: 'key-2', isSelected: true },
              ]);
            });

            it('should call itemsSelected with isSelected:false for each currentDeselectedRowKey', () => {
              const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
              const itemsSelectedSpy = jest.spyOn(coordinatorService, 'itemsSelected');

              component.gridOptions.onSelectionChanged({
                selectedRowsData: [],
                currentSelectedRowKeys: [],
                currentDeselectedRowKeys: ['key-3'],
              } as any);

              expect(itemsSelectedSpy).toHaveBeenCalledWith([{ itemId: 'key-3', isSelected: false }]);
            });

            it('should NOT call itemsSelected when triggered from element grid', () => {
              const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
              const itemsSelectedSpy = jest.spyOn(coordinatorService, 'itemsSelected');
              component.isTriggeredFromElementGrid.set(true);

              component.gridOptions.onSelectionChanged({
                selectedRowsData: [],
                currentSelectedRowKeys: ['key-1'],
                currentDeselectedRowKeys: [],
              } as any);

              expect(itemsSelectedSpy).not.toHaveBeenCalled();
            });

            it('should NOT call itemsSelected when both key arrays are empty', () => {
              const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
              const itemsSelectedSpy = jest.spyOn(coordinatorService, 'itemsSelected');

              component.gridOptions.onSelectionChanged({
                selectedRowsData: [],
                currentSelectedRowKeys: [],
                currentDeselectedRowKeys: [],
              } as any);

              expect(itemsSelectedSpy).not.toHaveBeenCalled();
            });
          });
        });

        describe('onItemSelected', () => {
          beforeEach(() => {
            component.itemsGrid = {
              dxGrid: {
                instance: {
                  selectRows: jest.fn() as any,
                  deselectRows: jest.fn() as any,
                },
              },
            } as MEPGridComponent;
          });

          it('should call selectRows when isSelected is true', () => {
            component.onItemSelected({ itemId: 'row-1', isSelected: true });

            expect(component.itemsGrid.dxGrid.instance.selectRows).toHaveBeenCalledWith(['row-1'], true);
          });

          it('should call deselectRows when isSelected is false', () => {
            component.onItemSelected({ itemId: 'row-1', isSelected: false });

            expect(component.itemsGrid.dxGrid.instance.deselectRows).toHaveBeenCalledWith(['row-1']);
          });

          it('should set isTriggeredFromElementGrid to true before selection and false after', () => {
            const selectRowsSpy = jest
              .spyOn(component.itemsGrid.dxGrid.instance, 'selectRows')
              .mockImplementation(() => {
                expect(component.isTriggeredFromElementGrid()).toBe(true);
                return undefined;
              });

            component.onItemSelected({ itemId: 'row-1', isSelected: true });

            expect(selectRowsSpy).toHaveBeenCalled();
            expect(component.isTriggeredFromElementGrid()).toBe(false);
          });
        });

        describe('deleteButton', () => {
          it('should be disabled if no rows are selected', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeTrue();
              done();
            });

            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
          });

          it('should enable if grid row selected', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });

            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
              { id: '1' } as QuantityTakeoffItem,
            ]);
          });
        });

        it('should have deleteDisabled tooltip if no rows are selected', (done) => {
          // Arrange
          translocoService.translate.mockImplementation((key: string) => key);
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');

          // Act: Subscribe to listen for the emission
          item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
            // Assert
            expect(translocoService.translate).toHaveBeenCalledWith(
              'quantityTakeoffFeature.deleteTakeoff.deleteDisabled'
            );
            expect(tooltip).toBe('quantityTakeoffFeature.deleteTakeoff.deleteDisabled');
            done();
          });

          // Act: Trigger state change
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
        });

        it('should have deleteEnabled tooltip if grid row selected', (done) => {
          // Arrange
          translocoService.translate.mockImplementation((key: string) => key);
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
          const mockSelectedRows = [{ id: '1' } as QuantityTakeoffItem];

          // Act: Subscribe to listen for the emission
          item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
            // Assert
            expect(translocoService.translate).toHaveBeenCalledWith(
              'quantityTakeoffFeature.deleteTakeoff.deleteEnabled'
            );
            expect(tooltip).toBe('quantityTakeoffFeature.deleteTakeoff.deleteEnabled');
            done();
          });

          // Act: Trigger state change
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next(mockSelectedRows);
        });

        it('should show toastbar on update success based on the flag from state service', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.selectedView = { isDefaultView: false } as View;

          isGridViewUpdated$Subject.next(true);

          expect(toastService.success).toHaveBeenCalledWith(successMessage);
          expect(mepGridViewsApiService.setIsGridUpdated).toHaveBeenCalledWith(false);
        });

        it('On Cell click it should select the annotation that is linked', () => {
          let emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.onCellClick({
            column: { name: 'count' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith('1');
        });

        it('On Cell click it should emit clearSelectedAnnotation, if the select filed does not have annotation linked', () => {
          let emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.onCellClick({
            column: { name: 'width' },
            data: { count: { annotationId: '1234', quantityTakeoffId: '1' } },
          } as any);

          expect(emitterSpy).toHaveBeenCalledWith(clearSelectedAnnotation);
        });

        it('should not emit when event is falsy', () => {
          const emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.onCellClick(null as any);

          expect(emitterSpy).not.toHaveBeenCalled();
        });

        it('should not emit when event.data is null', () => {
          const emitterSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.onCellClick({ column: { name: 'count' }, data: null } as any);

          expect(emitterSpy).not.toHaveBeenCalled();
        });

        it('should get Application Settings Group if exists', () => {
          isApplicationSettingsGroupExists$Subject.next(true);

          expect(mepGridViewsApiService.getAllGridViews).toHaveBeenCalled();
        });

        it('should set default view as selected view if there are NO application settings available', () => {
          isApplicationSettingsGroupExists$Subject.next(false);

          expect(mepGridViewsApiService.setSelectedView).toHaveBeenCalledWith(component.allActivePropertiesView);
        });

        it('should set isGridEdited flag accordingly on facade flag change', () => {
          (mepGridViewsApiService.setGridEdited as jest.Mock)(true);
          expect(component.isGridEdited()).toBeTruthy();

          (mepGridViewsApiService.setGridEdited as jest.Mock)(false);
          expect(component.isGridEdited()).toBeFalsy();
        });

        it('should set the current grid state on custom view save', () => {
          (component.itemsGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({});
          const gridState = {
            columns: [
              {
                visibleIndex: 2,
                dataField: 'itemType',
                name: 'itemType',
                dataType: 'string',
                visible: true,
                fixed: true,
                visibleWidth: undefined,
              },
            ],
            filterValue: null,
            pageIndex: 0,
            pageSize: 50,
            searchText: '',
          };

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(component.currentGridStateInfo).toEqual(gridState);
        });

        it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined on state storing customSave', () => {
          (component.itemsGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({});
          const gridState = {
            columns: [
              {
                visibleIndex: 2,
                dataField: 'itemType',
                name: 'itemType',
                dataType: 'string',
                visible: true,
                fixed: true,
                visibleWidth: undefined,
              },
            ],
            filterValue: null,
            pageIndex: 0,
            pageSize: 50,
            searchText: '',
          };

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(gridState);
          expect(component.currentGridStateInfo).toEqual(gridState);
        });

        describe('gridOptions.stateStoring.customLoad', () => {
          it('should configure customLoad as arrow function', () => {
            component['setUpGridOptions']();

            expect(component.gridOptions.stateStoring.customLoad).toBeDefined();
            expect(typeof component.gridOptions.stateStoring.customLoad).toBe('function');
          });

          it('should call mepGridViewsApiService.loadSelectedViewGridConfig when customLoad is invoked', async () => {
            const mockGridConfig = [
              { id: 'col1', name: 'Column 1', type: 'string', visible: true },
              { id: 'col2', name: 'Column 2', type: 'number', visible: false },
            ];
            (mepGridViewsApiService.loadSelectedViewGridConfig as jest.Mock).mockResolvedValue(mockGridConfig);

            component['setUpGridOptions']();
            const result = await component.gridOptions.stateStoring.customLoad();

            expect(mepGridViewsApiService.loadSelectedViewGridConfig).toHaveBeenCalledTimes(1);
            expect(result).toEqual(mockGridConfig);
          });

          it('should return Promise when invoked', () => {
            const mockGridConfig = [{ id: 'col1', name: 'Column 1' }];
            (mepGridViewsApiService.loadSelectedViewGridConfig as jest.Mock).mockResolvedValue(mockGridConfig);

            component['setUpGridOptions']();
            const result = component.gridOptions.stateStoring.customLoad();

            expect(result).toBeInstanceOf(Promise);
          });
        });

        describe('createSelectionOptions', () => {
          it('should always configure checkbox selection options', () => {
            component['setUpGridOptions']();

            expect(component.gridOptions.selection).toEqual(
              expect.objectContaining({
                mode: 'multiple',
                selectAllMode: 'allPages',
                allowSelectAll: true,
                showCheckBoxesMode: 'onClick',
              })
            );
          });
        });

        describe('onOptionChanged', () => {
          describe('on Editing Grid ', () => {
            beforeEach(() => {
              component.isGridLoaded = true;
              (mepGridViewsApiService.setGridEdited as jest.Mock)(false);
            });

            it('should not show edited tag on unwanted mouse and edit events', () => {
              component.gridOptions.onOptionChanged({ fullName: 'hoveredElement' } as any);
              expect(component.isGridEdited()).toBeFalse();

              component.gridOptions.onOptionChanged({ fullName: 'paging.pageIndex' } as any);
              expect(component.isGridEdited()).toBeFalsy();
            });

            it('should show edited tag on column width change', async () => {
              (gridConfig.validateGridEditEvent as jest.Mock).mockReturnValueOnce(true);
              const optionChangedArgs = <any>{
                fullName: 'columns[0].width',
                value: 100,
                previousValue: 10,
              };

              component.gridOptions.onOptionChanged(optionChangedArgs);

              expect(component.isGridEdited()).toBeTruthy();
            });
          });

          it('should set the isColumnFilterActive flag to true if column filter is applied', () => {
            component.isGridLoaded = false;
            component[`isColumnFilterActive`] = false;
            const event = { fullName: 'columns[1].filterValue', value: 'not null' };

            component[`onOptionChanged`](event);

            expect(component[`isColumnFilterActive`]).toBeTrue();
          });
        });

        it('should save the current grid state on save changes', () => {
          (mepGridViewsApiService.setGridEdited as jest.Mock)(true);
          component.currentGridStateInfo = { columns: [] };
          component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
          component.inactiveColumnsList = [{ id: 'origin', name: 'Origin' } as any];

          component.saveCurrentGridState();

          expect(mepGridViewsApiService.updateGridView).toHaveBeenCalledWith(component.selectedView.id, 'Value', {
            gridConfig: { columns: [] },
            inactiveColumnsInfo: ['origin'],
          });
        });

        it('should NOT call setGridEdited synchronously when saveCurrentGridState is called', () => {
          // Arrange
          jest.clearAllMocks();
          component.currentGridStateInfo = { columns: [] };
          component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
          component.inactiveColumnsList = [];

          // Act
          component.saveCurrentGridState();

          // Assert
          expect(mepGridViewsApiService.setGridEdited).not.toHaveBeenCalled();
        });

        it('should call setGridEdited(false) when updateGridViewSuccessEvent$ emits', () => {
          // Arrange
          component.ngOnInit();
          jest.clearAllMocks();

          // Act
          updateGridViewSuccessEvent$Subject.next({});

          // Assert
          expect(mepGridViewsApiService.setGridEdited).toHaveBeenCalledWith(false);
        });

        describe('manage properties', () => {
          it('should have manage properties on toolbar items', () => {
            expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'manageProperties')).toBeDefined();
          });

          it('should restore previous active and inactive columns lists when dialog is closed', () => {
            // Setup initial state
            component.previousActiveColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
            ] as PropertyInfo[];

            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure },
            ] as PropertyInfo[];

            component.previousInactiveColumnsList = [
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
            ] as PropertyInfo[];

            component.inactiveColumnsList = [
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
            ] as PropertyInfo[];

            // Call the method under test
            component.onManagePropertiesDialogClosed();

            // Verify state is restored correctly
            expect(component.activeColumnsList).toEqual(component.previousActiveColumnsList);
            expect(component.inactiveColumnsList).toEqual(component.previousInactiveColumnsList);
          });
        });

        it('should reset the active column list to preious value on Manage Properties Cancel click', () => {
          component.previousActiveColumnsList = [
            { id: 'itemDescription', name: 'Item Description', isHidden: false },
            { id: 'itemType', name: 'Item Type', isHidden: true },
          ];
          component.activeColumnsList = [
            { id: 'itemDescription', name: 'Item Description', isHidden: true },
            { id: 'itemType', name: 'Item Type', isHidden: false },
          ];

          expect(component.activeColumnsList).not.toEqual(component.previousActiveColumnsList);

          component.onManagePropertiesDialogClosed();
          expect(component.activeColumnsList).toEqual(component.previousActiveColumnsList);
        });

        describe('onElementGridUpdating', () => {
          it('should reload the dataSource', () => {
            const beingLoadingSpy = jest.fn();
            (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              beginCustomLoading: beingLoadingSpy,
            } as any);
            component.onElementGridUpdating();

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
          });
        });

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const endCustomLoadingSpy = jest.fn();
            (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              endCustomLoading: endCustomLoadingSpy,
            } as any);
            component.onElementUpdated();

            expect((component.itemsGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalledTimes(1);
            expect(endCustomLoadingSpy).toHaveBeenCalledTimes(1);
          });
        });

        describe('mergeTakeoffItemsButton', () => {
          it('should exist in the toolbar items', () => {
            // Arrange / Act
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'mergeTakeoffItemsButton');

            // Assert
            expect(item).toBeDefined();
          });

          it('should have htmlTemplateRef defined', () => {
            // Arrange / Act
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'mergeTakeoffItemsButton');

            // Assert
            expect(item.htmlTemplateRef).toBeDefined();
          });
        });

        describe('addTakeoffElementButton', () => {
          it('should be disabled if no rows are selected', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => {
              expect(disabled).toBeTruthy();
              done();
            });

            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
          });

          it('should be disabled when only element rows are selected (all have parentId)', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => {
              expect(disabled).toBeTruthy();
              done();
            });

            // All rows have a parentId — no parent row selected
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
              { id: 'elem-1', parentId: 'parent-1' } as QuantityTakeoffItem,
              { id: 'elem-2', parentId: 'parent-1' } as QuantityTakeoffItem,
            ]);
          });

          it('should be disabled when rows from multiple different parents are selected', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => {
              expect(disabled).toBeTruthy();
              done();
            });

            // Two parent rows selected — parentIds.length > 1
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
              { id: 'parent-1' } as QuantityTakeoffItem,
              { id: 'parent-2' } as QuantityTakeoffItem,
            ]);
          });

          it('should be enabled when exactly one parent row is selected', (done) => {
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => {
              expect(disabled).toBeFalsy();
              done();
            });

            // One parent row (no parentId) — should enable the button
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
              { id: 'parent-1' } as QuantityTakeoffItem,
            ]);
          });

          it('should have disabled tooltip if no rows are selected', (done) => {
            // Arrange
            translocoService.translate.mockImplementation((key: string) => key);
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');

            // Act: Subscribe to listen for the emission
            item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
              // Assert
              expect(translocoService.translate).toHaveBeenCalledWith(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              expect(tooltip).toBe(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              done();
            });

            // Act: Trigger state change
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
          });

          it('should have disabled tooltip when only element rows are selected (all have parentId)', (done) => {
            // Arrange
            translocoService.translate.mockImplementation((key: string) => key);
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            const mockSelectedRows = [
              { id: 'elem-1', parentId: 'parent-1' } as QuantityTakeoffItem,
              { id: 'elem-2', parentId: 'parent-1' } as QuantityTakeoffItem,
            ];

            // Act: Subscribe to listen for the emission
            item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
              // Assert
              expect(translocoService.translate).toHaveBeenCalledWith(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              expect(tooltip).toBe(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              done();
            });

            // Act: Trigger state change (All rows have a parentId — no parent row selected)
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next(mockSelectedRows);
          });

          it('should have disabled tooltip when rows from multiple different parents are selected', (done) => {
            // Arrange
            translocoService.translate.mockImplementation((key: string) => key);
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            const mockSelectedRows = [
              { id: 'parent-1' } as QuantityTakeoffItem,
              { id: 'parent-2' } as QuantityTakeoffItem,
            ];

            // Act: Subscribe to listen for the emission
            item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
              // Assert
              expect(translocoService.translate).toHaveBeenCalledWith(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              expect(tooltip).toBe(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextDisabled'
              );
              done();
            });

            // Act: Trigger state change (Two parent rows selected — parentIds.length > 1)
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next(mockSelectedRows);
          });

          it('should have enabled tooltip when exactly one parent row is selected', (done) => {
            // Arrange
            translocoService.translate.mockImplementation((key: string) => key);
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            const mockSelectedRows = [{ id: 'parent-1' } as QuantityTakeoffItem];

            // Act: Subscribe to listen for the emission
            item.tooltipText$.pipe(take(1)).subscribe((tooltip) => {
              // Assert
              expect(translocoService.translate).toHaveBeenCalledWith(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextEnabled'
              );
              expect(tooltip).toBe(
                'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElementToolTipTextEnabled'
              );
              done();
            });

            // Act: Trigger state change (One parent row (no parentId))
            (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next(mockSelectedRows);
          });
        });

        describe('on grid horizontal Scroll', () => {
          it('should update scrollLeft on scroll', fakeAsync(() => {
            const mockScrollable = {
              scrollLeft: jest.fn(() => 100),
              on: (eventName: string, callback: () => void) => {
                if (eventName === 'scroll') {
                  callback();
                }
              },
            };
            const mockEvent = {
              component: {
                element() {
                  return {};
                },
                totalCount() {
                  return 0;
                },
                getScrollable: () => mockScrollable,
              },
            };

            component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(component.scrollLeft).toBe(100);
          }));
        });

        describe('downloadTakeoffItems', () => {
          it('should download the takeoff data', fakeAsync(() => {
            const { Workbook } = jest.requireMock('exceljs');
            const mockWriteBuffer = jest.fn().mockResolvedValue(new Uint8Array([1, 2, 3]));
            const mockWorksheet = {
              spliceRows: jest.fn(),
              getCell: jest.fn().mockReturnValue({ alignment: undefined, font: undefined }),
              mergeCells: jest.fn(),
              columnCount: 5,
              views: [],
            };
            Workbook.mockImplementation(() => ({
              addWorksheet: jest.fn().mockReturnValue(mockWorksheet),
              xlsx: { writeBuffer: mockWriteBuffer },
            }));

            const saveAsSpy = jest.fn();
            component.fileSaver.saveAs = saveAsSpy;
            const exportDataGridSpy = jest
              .spyOn(component.excelExporter, 'exportDataGrid')
              .mockReturnValue(Promise.resolve(true));

            component.downloadTakeoffItems();
            flush();

            expect(exportDataGridSpy).toHaveBeenCalledTimes(1);
            expect(exportDataGridSpy).toHaveBeenCalledWith(
              expect.objectContaining({
                component: component.itemsGrid.dxGrid.instance,
                selectedRowsOnly: false,
              })
            );
            expect(saveAsSpy).toHaveBeenCalledTimes(1);
          }));
        });

        describe('Download Takeoff Data', () => {
          it('should disable download takeoff data button if there are no takeoff items', () => {
            let buttonIsDisabled = false;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            component[`isTakeoffItemsAvailable`].next(false);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeTruthy();
          });

          it('should not disable download takeoff data button if there are takeoff items', () => {
            let buttonIsDisabled = true;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'downloadTakeoffDataButton');
            component[`isTakeoffItemsAvailable`].next(true);
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            expect(buttonIsDisabled).toBeFalsy();
          });

          it('should call downloadTakeoffItems when download button clicked', () => {
            let spyDownloadTakeoffItems = jest.spyOn(component, 'downloadTakeoffItems');
            spyDownloadTakeoffItems.mockResolvedValueOnce({} as never);

            component.gridOptions.toolbarOptions.items
              .find((x) => x.id === 'downloadTakeoffDataButton')
              .itemClicked({});

            expect(spyDownloadTakeoffItems).toHaveBeenCalled();
          });
        });

        describe('customizeExcelCell', () => {
          const updatedValue = 'Updated';
          beforeEach(() => {
            (gridConfig.getCustomCellDisplayValue as jest.Mock).mockReturnValueOnce(updatedValue);
          });
          describe('- on gridCell rowType - ', () => {
            it('should not modify excelCell value if rowType is not data', () => {
              const mockGridCell = {
                rowType: 'header',
              };
              const mockOptions = {
                gridCell: mockGridCell,
                excelCell: {
                  value: 'Initial Value',
                },
              };

              component.customizeExcelCell(mockOptions);

              expect(mockOptions.excelCell.value).toBe('Initial Value');
            });

            describe('- on gridCell rowType - data', () => {
              describe('- on column.dataField - ', () => {
                it('should not modify excelCell value if column.dataField is neither itemType nor jobModelID', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'itemDescription',
                    },
                    value: 'M_RPC Beetle',
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'M_RPC Beetle',
                    },
                  };

                  component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe('M_RPC Beetle');
                });

                it('should modify excelCell value if column.dataField is itemType', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'itemType',
                    },
                    value: 'objectType',
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'objectType',
                    },
                  };

                  component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe(updatedValue);
                });

                it('should modify excelCell value if column.dataField is jobModelId', () => {
                  const mockGridCell = {
                    rowType: 'data',
                    column: {
                      dataField: 'jobModelId',
                    },
                    value: 'objectType',
                  };
                  const mockOptions = {
                    gridCell: mockGridCell,
                    excelCell: {
                      value: 'objectType',
                    },
                  };

                  component.customizeExcelCell(mockOptions);
                  expect(mockOptions.excelCell.value).toBe(updatedValue);
                });
              });
            });
          });
        });

        it('should emit the selected element takeoff id when the cell is selected in element grid', () => {
          let selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

          component.selectedElementTakeoffId('1');

          expect(selectedTakeoffIdSpy).toHaveBeenCalledWith('1');
        });

        it('should begin loader when resetProperty$ emits', () => {
          const beginLoadingSpy = jest.fn();
          (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            beginCustomLoading: beginLoadingSpy,
          } as any);

          (quantityTakeoffManagerFacade.resetProperty$ as Subject<any>).next({});

          expect(beginLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeTruthy();
        });

        it('should end loader and refresh the grid when resetPropertyResponse$ emits (success)', () => {
          const endLoadingSpy = jest.fn();
          component.itemsGrid = {
            dxGrid: {
              instance: {
                refresh: jest.fn(),
                instance: jest.fn().mockReturnValue({ endCustomLoading: endLoadingSpy } as any),
              },
            },
          } as any;

          (quantityTakeoffManagerFacade.resetPropertyResponse$ as Subject<{ isSuccess: boolean }>).next({
            isSuccess: true,
          });

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.itemsGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        });

        it('should end loader and refresh the grid when resetPropertyResponse$ emits (failure)', () => {
          const endLoadingSpy = jest.fn();
          component.itemsGrid = {
            dxGrid: {
              instance: {
                refresh: jest.fn(),
                instance: jest.fn().mockReturnValue({ endCustomLoading: endLoadingSpy } as any),
              },
            },
          } as any;

          (quantityTakeoffManagerFacade.resetPropertyResponse$ as Subject<{ isSuccess: boolean }>).next({
            isSuccess: false,
          });

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.itemsGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        });

        it('should end custom loading when takeoff manager is loaded', () => {
          const endLoadingSpy = jest.fn();
          (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            endCustomLoading: endLoadingSpy,
          } as any);
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = true;

          (quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$ as Subject<any>).next({});

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeFalse();
        });

        it('should end custom loading when details grid is loaded', () => {
          const endLoadingSpy = jest.fn();
          (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            endCustomLoading: endLoadingSpy,
          } as any);
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = true;

          (quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$ as Subject<any>).next({ parentId: '1' });

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeFalse();
        });

        it('should not call end custom loading when loader is not enabled', () => {
          const endLoadingSpy = jest.fn();
          (component.itemsGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            endCustomLoading: endLoadingSpy,
          } as any);
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = false;

          (quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$ as Subject<any>).next({ parentId: '1' });

          expect(endLoadingSpy).not.toHaveBeenCalled();
          expect(component.loaderEnabled).toBeFalse();
        });

        describe('ngOnDestroy', () => {
          it('should clear row selection on destroy', () => {
            fixture.destroy();

            expect(quantityTakeoffManagerFacade.clearRowsSelection).toHaveBeenCalled();
          });
        });

        describe('viewToggleButtonClicked', () => {
          it('should toggle show3DView value when viewToggleButtonClicked is called', () => {
            component.show3DView = true;

            component.viewToggleButtonClicked();

            expect(component.show3DView).toBe(false);
          });
        });

        describe('isDrawingSelected$', () => {
          it('should initialize set3DView based on isDrawingSelected$ from facade', () => {
            (quantityTakeoffManagerFacade.isDrawingSelected$ as Subject<boolean>).next(true);

            // Call the method
            component.setViewToggleButtonImage();

            // Since isDrawingSelected$ returns false, show3DView should be true
            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(false);
            expect(component.show3DView).toBe(false);

            quantityTakeoffManagerFacade.set3DView.mockClear();
            (quantityTakeoffManagerFacade.isDrawingSelected$ as Subject<boolean>).next(false);

            component.setViewToggleButtonImage();

            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(true);
            expect(component.show3DView).toBe(true);
          });
        });
      });
    });
  });

  describe('initializeOnTakeoffManagerLoaded', () => {
    it('should properly initialize grid when takeoff manager is loaded', () => {
      // Setup
      component.areManagePropertyChangesPending = false;
      component.loaderEnabled = false;
      component.isGridLoaded = false;

      // Mock the grid configuration
      component.itemsGrid = {
        dxGrid: {
          instance: {
            columnOption: jest.fn(),
            getVisibleColumns: jest.fn().mockReturnValue([]),
            repaint: jest.fn(),
          },
          _setOption: jest.fn(),
          dataSource: {
            reload: jest.fn(),
          },
        },
      } as any;

      // Mock takeoff items
      component.takeoffItems = {
        items: jest.fn().mockReturnValue([{ id: '1' }]),
      } as any;

      // Set gridConfig.rowSelector
      component['gridConfig'].rowSelector = 'rowSelector';

      // Create spy for isTakeoffItemsAvailable
      const isTakeoffItemsAvailableSpy = jest.spyOn(component['isTakeoffItemsAvailable'], 'next');

      component['initializeSubscriptions']();
      (quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$ as Subject<any>).next({});

      // Verify the grid initialization happened
      expect(component.isGridLoaded).toBeTrue();
      expect(isTakeoffItemsAvailableSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('loadActiveColumnsDetails', () => {
    it('should emit activeColumnsListChange$ with correct text for both 3D and non-3D properties', () => {
      // Arrange
      const nextSpy = jest.spyOn((component as any).activeColumnsListChange$, 'next');
      (component as any).selectedView = {
        isDefaultView: false,
        gridConfig: {
          columns: [
            { name: 'Length,Product', caption: 'Length', visible: true }, // 3D property (has comma)
            { name: 'itemDescription', caption: 'Item Description', visible: true }, // non-3D property
          ],
        },
      };

      // Act
      (component as any).loadActiveColumnsDetails();

      // Assert
      expect(nextSpy).toHaveBeenCalledWith([
        { text: 'Length,Product', id: 'Length,Product' },
        { text: 'Item Description', id: 'itemDescription' },
      ]);
    });
  });

  describe('activeColumnsListChange$ subscription', () => {
    it('should project fields correctly and exclude hidden columns', () => {
      // Setup grid and mock data source
      const dataSource = new DataSource({ load: () => Promise.resolve([]) });

      // Initialize mepGrid before setting its properties
      component.itemsGrid = { dxGrid: null } as any;
      component.itemsGrid.dxGrid = {
        dataSource: dataSource,
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue([
            { id: 'itemDescription', name: 'Item Description' },
            { id: 'itemType', name: 'Item Type' },
            { id: 'count', name: 'Count' },
            { id: 'Width,Dimensions', name: 'Width,Dimensions' },
          ]),
        },
      } as any;

      // Setup active columns list with some hidden columns
      const activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description', isHidden: false },
        { id: 'itemType', name: 'Item Type', isHidden: false },
        { id: 'count', name: 'Count', isHidden: false },
        { id: 'documentName', name: 'Document Name', isHidden: true }, // Should be excluded (hidden)
        { id: 'Length,Dimensions', name: 'Length', isHidden: true }, // Should be excluded (hidden)
        { id: 'Width,Dimensions', name: 'Width', isHidden: false },
      ];

      const setFieldsToProjectSpy = jest.spyOn(quantityTakeoffManagerFacade, 'setFieldsToProject');

      // Mock reload method
      const reloadSpy = jest.spyOn(dataSource, 'reload');

      // Expected fields to project - core fields plus non-hidden and non-excluded columns
      // The 'documentName' and 'rowSelector' (if gridConfig.rowSelector is defined)
      // are filtered out by the component's logic.
      const expectedFieldsToProject = [
        ...CORE_CONNECT_FILE_ITEM_ATTRIBUTES,
        'itemDescription',
        'itemType',
        'count',
        'Width,Dimensions',
        // Note: 'documentName' and 'Length,Dimensions' are correctly excluded due to `isHidden: true`
        // No need to explicitly exclude 'documentName' here as it's not expected to be visible
      ];

      component['initializeSubscriptions']();
      component['activeColumnsListChange$'].next(activeColumnsList);

      // Verify fields are projected correctly
      expect(setFieldsToProjectSpy).toHaveBeenCalledWith(expectedFieldsToProject);

      // Verify data source is reloaded
      expect(reloadSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle an empty active columns list', () => {
      // Setup grid and mock data source
      const dataSource = new DataSource({ load: () => Promise.resolve([]) });

      // Initialize mepGrid before setting its properties
      component.itemsGrid = { dxGrid: null } as any;
      component.itemsGrid.dxGrid = {
        dataSource: dataSource,
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue([]),
        },
      } as any;

      const setFieldsToProjectSpy = jest.spyOn(quantityTakeoffManagerFacade, 'setFieldsToProject');

      // Mock reload method
      const reloadSpy = jest.spyOn(dataSource, 'reload');

      component['initializeSubscriptions']();
      component['activeColumnsListChange$'].next([]);

      // Verify updateFieldsToProject was called with core attributes
      // When activeColumnsList is empty, the visibleColumns array will also be empty
      // so only CORE_CONNECT_FILE_ITEM_ATTRIBUTES should be projected.
      expect(setFieldsToProjectSpy).toHaveBeenCalledWith(CORE_CONNECT_FILE_ITEM_ATTRIBUTES);

      // Verify data source is reloaded
      expect(reloadSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('generateActiveInactiveColumns', () => {
    it('should correctly generate active and inactive columns from models and PSet definitions', () => {
      // Arrange
      const activatedDate = new Date();
      const models: Model3D[] = [
        {
          id: 'model1',
          activeVersion: {},
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        } as Model3D,
        {
          id: 'model2',
          activeVersion: {},
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue, activatedDate },
          ],
        } as Model3D,
      ];

      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
          connectVersionId: '1',
          pSetDefinitions: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        },
        {
          connectFileId: 'model2',
          connectVersionId: '1',
          pSetDefinitions: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
            { propertyName: 'Color', pSetName: 'Properties', propertyType: PropertyType.StringValue },
          ],
        },
      ];

      // Mock extractActiveDefaultColumns
      const defaultColumns: PropertyInfo[] = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'itemType', name: 'Item Type' },
      ] as PropertyInfo[];

      jest.spyOn(component as any, 'extractActiveDefaultColumns').mockReturnValue(defaultColumns);

      // Mock createPropertyInfoFromDefinition
      jest.spyOn(component as any, 'createPropertyInfoFromDefinition').mockImplementation((definition, model) => ({
        id: `${(definition as { propertyName: string; pSetName: string }).propertyName},${(definition as { propertyName: string; pSetName: string }).pSetName}`,
        name: (definition as { propertyName: string }).propertyName,
        setName: (definition as { pSetName: string }).pSetName,
        type: (definition as { propertyType: PropertyType }).propertyType,
        modelId: (model as { id: string }).id,
        isHidden: true, // Add isHidden property to match actual implementation
        activatedDate,
      }));

      // Mock convertModelPSetDefinitionsToPropertyInfos
      jest
        .spyOn(component as any, 'convertModelPSetDefinitionsToPropertyInfos')
        .mockImplementationOnce(
          () =>
            [
              {
                id: 'Length,Dimensions',
                name: 'Length',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
              {
                id: 'Width,Dimensions',
                name: 'Width',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
              },
              {
                id: 'ProductName,Product',
                name: 'ProductName',
                setName: 'Product',
                type: PropertyType.StringValue,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
            ] as PropertyInfo[]
        )
        .mockImplementationOnce(
          () =>
            [
              {
                id: 'Material,Properties',
                name: 'Material',
                setName: 'Properties',
                type: PropertyType.StringValue,
                modelId: 'model2',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
              {
                id: 'Color,Properties',
                name: 'Color',
                setName: 'Properties',
                type: PropertyType.StringValue,
                modelId: 'model2',
                isHidden: true, // Add isHidden property
              },
            ] as PropertyInfo[]
        );

      // Act
      const result = component['generateActiveInactiveColumns'](models, psetDefinitions);

      // Assert
      // We expect 5 items - 2 default columns and 3 3D properties with isHidden=true
      expect(result.activeColumns.length).toBe(5);

      // Verify default columns
      expect(result.activeColumns).toContainEqual({
        id: 'itemDescription',
        name: 'Item Description',
      });
      expect(result.activeColumns).toContainEqual({
        id: 'itemType',
        name: 'Item Type',
      });

      // Verify model1 active property
      expect(result.activeColumns).toContainEqual({
        id: 'Length,Dimensions',
        name: 'Length',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelId: 'model1',
        isHidden: true,
        activatedDate: expect.any(Date),
      });

      expect(result.activeColumns).toContainEqual({
        id: 'ProductName,Product',
        name: 'ProductName',
        setName: 'Product',
        type: PropertyType.StringValue,
        modelId: 'model1',
        isHidden: true,
        activatedDate: expect.any(Date),
      });

      expect(result.activeColumns).toContainEqual({
        id: 'Material,Properties',
        name: 'Material',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true,
        activatedDate: expect.any(Date),
      });

      // Check inactive columns - should contain Width and Color
      expect(result.inactiveColumns).toHaveLength(2);

      expect(result.inactiveColumns).toContainEqual({
        id: 'Width,Dimensions',
        name: 'Width',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelId: 'model1',
        isHidden: true,
      });

      expect(result.inactiveColumns).toContainEqual({
        id: 'Color,Properties',
        name: 'Color',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true,
      });
    });
  });

  describe('extractActiveDefaultColumns', () => {
    it('should extract non-3D default columns correctly', () => {
      // Arrange
      const defaultColumns: MEPColumnOptions[] = [
        { dataField: 'itemDescription', caption: 'Item Description', name: 'itemDescription' },
        { dataField: 'itemType', caption: 'Item Type', name: 'itemType' },
        { dataField: 'count', caption: 'Count', name: 'count' },
        { dataField: 'Length,Dimensions', caption: 'Length', name: 'Length,Dimensions' }, // This should be skipped
      ];

      // Mock gridConfig.getAllApplicableColumns
      jest.spyOn(gridConfig, 'getAllApplicableColumns').mockReturnValue(defaultColumns);

      // Mock createPropertyInfo
      jest.spyOn(component as any, 'createPropertyInfo').mockImplementation((name, id, type) => ({ id, name, type }));

      // Act
      const result = component['extractActiveDefaultColumns']();

      // Assert
      expect(result).toHaveLength(3); // Only non-3D properties

      // Check itemDescription is included
      expect(result[0]).toEqual({
        id: 'itemDescription',
        name: 'Item Description',
        type: undefined,
      });

      // Check itemType is included
      expect(result[1]).toEqual({
        id: 'itemType',
        name: 'Item Type',
        type: undefined,
      });

      // Check count has correct property type
      expect(result[2]).toEqual({
        id: 'count',
        name: 'Count',
        type: PropertyType.Count,
      });

      // Verify the 3D property was skipped
      expect(result.find((col) => col.id === 'Length,Dimensions')).toBeUndefined();
    });

    it('should handle empty default columns', () => {
      // Arrange
      jest.spyOn(gridConfig, 'getAllApplicableColumns').mockReturnValue([]);

      // Act
      const result = component['extractActiveDefaultColumns']();

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('classifyModelProperties', () => {
    it('should correctly classify model properties into active and inactive columns', () => {
      // Arrange
      const models: Model3D[] = [
        {
          id: 'model1',
          activeVersion: {},
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
        {
          id: 'model2',
          activeVersion: {},
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
      ];

      const activatedDate = new Date();
      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
          connectVersionId: '1',
          pSetDefinitions: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
        {
          connectFileId: 'model2',
          connectVersionId: '1',
          pSetDefinitions: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue, activatedDate },
            { propertyName: 'Color', pSetName: 'Properties', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
      ];

      // Mock createPropertyInfoFromDefinition
      jest.spyOn(component as any, 'createPropertyInfoFromDefinition').mockImplementation((definition, model) => ({
        id: `${(definition as { propertyName: string; pSetName: string }).propertyName},${(definition as { propertyName: string; pSetName: string }).pSetName}`,
        name: (definition as { propertyName: string }).propertyName,
        setName: (definition as { pSetName: string }).pSetName,
        type: (definition as { propertyType: PropertyType }).propertyType,
        modelId: (model as { id: string }).id,
        isHidden: true, // Add isHidden property to match actual implementation
        activatedDate,
      }));

      // Mock convertModelPSetDefinitionsToPropertyInfos
      jest
        .spyOn(component as any, 'convertModelPSetDefinitionsToPropertyInfos')
        .mockImplementationOnce(
          () =>
            [
              {
                id: 'Length,Dimensions',
                name: 'Length',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
              {
                id: 'Width,Dimensions',
                name: 'Width',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
              {
                id: 'ProductName,Product',
                name: 'ProductName',
                setName: 'Product',
                type: PropertyType.StringValue,
                modelId: 'model1',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
            ] as PropertyInfo[]
        )
        .mockImplementationOnce(
          () =>
            [
              {
                id: 'Material,Properties',
                name: 'Material',
                setName: 'Properties',
                type: PropertyType.StringValue,
                modelId: 'model2',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
              {
                id: 'Color,Properties',
                name: 'Color',
                setName: 'Properties',
                type: PropertyType.StringValue,
                modelId: 'model2',
                isHidden: true, // Add isHidden property
                activatedDate,
              },
            ] as PropertyInfo[]
        );

      // Act
      const result = component['classifyModelProperties'](models, psetDefinitions);

      // Assert
      // Check active columns
      expect(result.activeColumns).toHaveLength(3);

      // Check model1 active properties
      expect(result.activeColumns[0]).toEqual({
        id: 'Length,Dimensions',
        name: 'Length',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelId: 'model1',
        isHidden: true, // Include isHidden property in expected result
        activatedDate,
      });

      expect(result.activeColumns[1]).toEqual({
        id: 'ProductName,Product',
        name: 'ProductName',
        setName: 'Product',
        type: PropertyType.StringValue,
        modelId: 'model1',
        isHidden: true, // Include isHidden property in expected result
        activatedDate,
      });

      // Check model2 active properties
      expect(result.activeColumns[2]).toEqual({
        id: 'Material,Properties',
        name: 'Material',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true, // Include isHidden property in expected result
        activatedDate,
      });

      // Check inactive columns - active model properties should be removed from inactive list
      expect(result.inactiveColumns).toHaveLength(2);
      expect(result.inactiveColumns).toContainEqual({
        id: 'Width,Dimensions',
        name: 'Width',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelId: 'model1',
        isHidden: true, // Include isHidden property in expected result
        activatedDate,
      });
      expect(result.inactiveColumns).toContainEqual({
        id: 'Color,Properties',
        name: 'Color',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true, // Include isHidden property in expected result
        activatedDate,
      });
    });

    it('should handle models without active properties', () => {
      // Arrange
      const models: Model3D[] = [
        {
          id: 'model1',
          activeVersion: {},
          activeProperties: undefined,
        } as Model3D,
      ];

      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
          connectVersionId: '1',
          pSetDefinitions: [
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
          ],
        },
      ];

      // Mock convertModelPSetDefinitionsToPropertyInfos
      jest.spyOn(component as any, 'convertModelPSetDefinitionsToPropertyInfos').mockReturnValue([
        {
          id: 'Width,Dimensions',
          name: 'Width',
          setName: 'Dimensions',
          type: PropertyType.LengthMeasure,
          modelId: 'model1',
        },
      ] as PropertyInfo[]);

      // Act
      const result = component['classifyModelProperties'](models, psetDefinitions);

      // Assert
      expect(result.activeColumns).toEqual([]);
      expect(result.inactiveColumns).toHaveLength(1);
      expect(result.inactiveColumns[0]).toEqual({
        id: 'Width,Dimensions',
        name: 'Width',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelId: 'model1',
      });
    });

    it('should handle empty model and psetDefinitions arrays', () => {
      // Arrange
      const models: Model3D[] = [];
      const psetDefinitions: ConnectFilePsetDefinition[] = [];

      // Act
      const result = component['classifyModelProperties'](models, psetDefinitions);

      // Assert
      expect(result.activeColumns).toEqual([]);
      expect(result.inactiveColumns).toEqual([]);
    });
  });

  describe('onGroupingDefinitionUpdated', () => {
    it('should set groupingDefinitionsChanged to true and call beginCustomLoading on the grid instance when onGroupingDefinitionUpdated is called', () => {
      // Arrange: mock the grid instance and its methods
      component.groupingDefinitionsChanged = false;
      const beginCustomLoadingMock = jest.fn();
      const instanceMock = jest.fn(() => ({
        beginCustomLoading: beginCustomLoadingMock,
      }));
      component.itemsGrid = {
        dxGrid: {
          instance: {
            instance: instanceMock,
          },
        },
      } as any;

      // Act
      component.onGroupingDefinitionUpdated();

      // Assert
      expect(instanceMock).toHaveBeenCalled();
      expect(beginCustomLoadingMock).toHaveBeenCalledWith('');
      expect(component.groupingDefinitionsChanged).toBe(true);
    });
  });

  describe('createPropertyInfo', () => {
    it('should create a PropertyInfo object with name, id, and type', () => {
      const name = 'Test Name';
      const id = 'TestId';
      const type: PropertyType = PropertyType.LengthMeasure;

      const result = (component as any).createPropertyInfo(name, id, type);

      expect(result).toEqual({ name, id, type });
    });
  });

  describe('is3DProperty', () => {
    it('should return true if property contains a comma', () => {
      expect(is3DProperty('foo,bar')).toBe(true);
      expect(is3DProperty('property,set')).toBe(true);
    });

    it('should return false if property does not contain a comma', () => {
      expect(is3DProperty('foobar')).toBe(false);
      expect(is3DProperty('property')).toBe(false);
    });

    it('should return false if property is undefined', () => {
      expect(is3DProperty(undefined)).toBe(false);
    });

    it('should return false if property is an empty string', () => {
      expect(is3DProperty('')).toBe(false);
    });
  });

  /* ===============================================================================
   * Test cases without using private methods directly
   * ===============================================================================
   * IMPORTANT: All tests below this line follow Angular best practices by testing
   * public API and observable behavior instead of directly accessing private methods.
   *
   * Guidelines for future test development:
   * 1. Test component behavior through public methods and properties only
   * 2. Use gridOptions event handlers (onEditingStart, onEditorPreparing, etc.)
   * 3. Subscribe to public observables to verify state changes
   * 4. Mock dependencies and verify interactions through public interfaces
   * 5. Avoid using component['privateMethod']() or (component as any).privateMethod()
   * 6. Focus on testing what the component does, not how it does it internally
   *
   * Benefits:
   * - Tests remain stable during internal refactoring
   * - Better encapsulation and maintainability
   * - Tests document the component's public contract
   * - Easier to understand component behavior from tests
   *
   * NOTE ON TEST SETUP DUPLICATION:
   * --------------------------------
   * These tests currently repeat setup code (beforeEach blocks with estimate,
   * dataSource, gridConfig mocks, etc.) because the older tests above still rely
   * on their existing setup configuration. This duplication is temporary.
   *
   * FUTURE REFACTORING PLAN:
   * Once all tests are migrated to use public API testing approach, the setup
   * will be consolidated into a single global beforeEach block at the top of this
   * file. This will eliminate duplication and make tests more maintainable.
   *
   * When refactoring:
   * - Create shared setup utilities for common mocks (grid instance, facade, etc.)
   * - Move repeated beforeEach logic to top-level describe block
   * - Use test utilities/factories for complex object creation
   * - Consider extracting setup helpers into separate test utility files
   * =============================================================================== */

  describe('onEditingStart', () => {
    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture.detectChanges();
    });

    it('should prevent editing cell if cell linked to annotation', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'preventGridsEditingCellIfAnnotated');

      component.gridOptions.onEditingStart({} as any);

      expect(quantityTakeoffGridsCoordinatorService.preventGridsEditingCellIfAnnotated).toHaveBeenCalled();
    });
  });

  describe('onInitNewRow', () => {
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {},
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture.detectChanges();
    });

    it('should set item type to other when initializing new row', () => {
      mockDxGridInstance();
      const event = {
        data: {} as any,
      };
      component.gridOptions.onInitNewRow(event as any);

      expect(event.data.itemType).toBe('other');
    });

    it('should set origin to manual when initializing new row', () => {
      mockDxGridInstance();
      const event = {
        data: {} as any,
      };
      component.gridOptions.onInitNewRow(event as any);

      expect(event.data.origin).toBe(OriginType.manual);
    });

    it('should set new row grid instance when initializing new row', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'setNewRowGridInstance');
      mockDxGridInstance();

      const event = {
        data: {},
      };
      component.gridOptions.onInitNewRow(event as any);

      expect(quantityTakeoffGridsNewRowManagementService.setNewRowGridInstance).toHaveBeenCalled();
    });
  });

  describe('onCellPrepared', () => {
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: jest.fn(),
            }),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture.detectChanges();
    });

    it('should expand row show details grid when expand cell icon is clicked', () => {
      mockDxGridInstance();

      component.gridOptions.onCellPrepared({
        row: {
          isExpanded: true,
          key: 'id-1',
        },
      } as any);

      expect(component.ExpandedRowKeys).toContain('id-1');
    });

    it('should call itemGridExpanded on coordinator service when row is expanded', () => {
      mockDxGridInstance();
      const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(coordinatorService, 'itemGridExpanded');

      component.gridOptions.onCellPrepared({
        row: { isExpanded: true, key: 'id-1' },
      } as any);

      expect(coordinatorService.itemGridExpanded).toHaveBeenCalledWith('id-1');
    });

    it('should call beginCustomLoading only on first expansion of a row key', () => {
      const beginLoadingSpy = jest.fn();
      component.itemsGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({ beginCustomLoading: beginLoadingSpy }),
          },
        },
      } as any as MEPGridComponent;
      const coordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(coordinatorService, 'itemGridExpanded');

      // First call — key not in ExpandedRowKeys yet
      component.gridOptions.onCellPrepared({ row: { isExpanded: true, key: 'id-1' } } as any);
      expect(beginLoadingSpy).toHaveBeenCalledTimes(1);

      // Second call — key already in ExpandedRowKeys, loading should NOT fire again
      component.gridOptions.onCellPrepared({ row: { isExpanded: true, key: 'id-1' } } as any);
      expect(beginLoadingSpy).toHaveBeenCalledTimes(1);

      // itemGridExpanded is called on every onCellPrepared (outside the guard)
      expect(coordinatorService.itemGridExpanded).toHaveBeenCalledTimes(2);
      expect(coordinatorService.itemGridExpanded).toHaveBeenCalledWith('id-1');
    });

    it('should make cell read only if cell annotated', () => {
      mockDxGridInstance();
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'makeCellsReadOnlyIfAnnotated');

      component.gridOptions.onCellPrepared({} as any);

      expect(quantityTakeoffGridsCoordinatorService.makeCellsReadOnlyIfAnnotated).toHaveBeenCalled();
    });
  });

  describe('onEditorPreparing', () => {
    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should set up for validating new row when editor preparing event being triggered', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'validateNewRow');
      component.gridOptions.onEditorPreparing({} as any);

      expect(quantityTakeoffGridsNewRowManagementService.validateNewRow).toHaveBeenCalled();
    });
  });

  describe('onRowPrepared', () => {
    let mockActiveAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;

    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      mockActiveAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.None);
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ =
        mockActiveAddTakeoffWorkflowSubject.asObservable();
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should add row-disabled class when new row is active and row has id', () => {
      mockDxGridInstance();
      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      const mockElement = {
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
      };
      const event = {
        rowType: 'data',
        data: { id: 'row-123', itemDescription: 'Test Item' },
        rowElement: mockElement,
      };

      component.gridOptions.onRowPrepared(event as any);

      expect(mockElement.classList.add).toHaveBeenCalledWith('row-disabled');
      expect(mockElement.classList.remove).not.toHaveBeenCalled();
    });

    it('should remove row-disabled class when new row is not active and row has id', () => {
      mockDxGridInstance();
      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.None);
      const mockElement = {
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
      };
      const event = {
        rowType: 'data',
        data: { id: 'row-456', itemDescription: 'Another Item' },
        rowElement: mockElement,
      };

      component.gridOptions.onRowPrepared(event as any);

      expect(mockElement.classList.remove).toHaveBeenCalledWith('row-disabled');
      expect(mockElement.classList.add).not.toHaveBeenCalled();
    });

    it('should not modify classes when row type is not data', () => {
      mockDxGridInstance();
      const mockElement = {
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
      };

      const event = {
        rowType: 'header',
        data: { id: 'row-789' },
        rowElement: mockElement,
      };

      component.gridOptions.onRowPrepared(event as any);

      expect(mockElement.classList.add).not.toHaveBeenCalled();
      expect(mockElement.classList.remove).not.toHaveBeenCalled();
    });

    it('should not modify classes when row data has no id', () => {
      mockDxGridInstance();
      const mockElement = {
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
      };

      const event = {
        rowType: 'data',
        data: { itemDescription: 'New Item without ID' },
        rowElement: mockElement,
      };

      component.gridOptions.onRowPrepared(event as any);

      expect(mockElement.classList.add).not.toHaveBeenCalled();
      expect(mockElement.classList.remove).not.toHaveBeenCalled();
    });
  });

  describe('onAddTakeoffItemClick', () => {
    const dataSource = {
      reload: jest.fn() as any,
      items: jest.fn().mockImplementation(() => []) as any,
    } as DataSource;

    beforeEach(() => {
      estimatesApi.selectedEstimate$ = of({ id: 'estimate1' } as Estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture.detectChanges();
    });

    it('should add new row when addTakeoffButton is clicked', fakeAsync(() => {
      const addButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton');
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            addRow: jest.fn(),
            getScrollable: jest.fn().mockReturnValue({ scrollTo: jest.fn() }),
            repaint: jest.fn(),
            refresh: jest.fn(),
          } as any,
        },
      } as MEPGridComponent;

      addButton.itemClicked({});

      // Wait for setTimeout in addNewRowToGrid
      tick(100);

      expect(component.itemsGrid.dxGrid.instance.addRow).toHaveBeenCalled();
    }));

    it('should scroll to top when addTakeoffButton is clicked', () => {
      const addButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton');
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            addRow: jest.fn(),
            getScrollable: jest.fn().mockReturnValue({ scrollTo: jest.fn() }),
            repaint: jest.fn(),
            refresh: jest.fn(),
          } as any,
        },
      } as MEPGridComponent;

      addButton.itemClicked({});

      expect(component.itemsGrid.dxGrid.instance.getScrollable().scrollTo).toHaveBeenCalledWith({ top: 0, left: 0 });
    });

    it('should change editing mode to batch when addTakeoffButton is clicked', () => {
      const addButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton');
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            addRow: jest.fn(),
            getScrollable: jest.fn().mockReturnValue({ scrollTo: jest.fn() }),
            repaint: jest.fn(),
            refresh: jest.fn(),
          } as any,
        },
      } as MEPGridComponent;

      addButton.itemClicked({});

      expect(component.itemsGrid.dxGrid.instance.option).toHaveBeenCalledWith('editing.mode', 'batch');
    });
  });

  describe('onAddTakeoffCommit', () => {
    const estimate = { id: 'estimate-123' } as Estimate;
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: jest.fn(),
              endCustomLoading: jest.fn(),
            }),
          },
        },
      } as any as MEPGridComponent;
    };
    let activeAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;
    let isNewRowValidSubject: Subject<boolean>;

    beforeEach(() => {
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      activeAddTakeoffWorkflowSubject = new Subject<AddTakeoffWorkflow>();
      isNewRowValidSubject = new Subject<boolean>();

      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      Object.defineProperty(quantityTakeoffGridsNewRowManagementService, 'isNewRowValid$', {
        value: isNewRowValidSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ = activeAddTakeoffWorkflowSubject.asObservable();
      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should commit new row changes when commit button is clicked', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'commitNewRowChanges');
      mockDxGridInstance();

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(quantityTakeoffGridsNewRowManagementService.commitNewRowChanges).toHaveBeenCalled();
    });

    it('should begin custom loading when commit button is clicked', () => {
      mockDxGridInstance();
      const beginLoadingSpy = jest.spyOn(component.itemsGrid.dxGrid.instance.instance(), 'beginCustomLoading');

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(beginLoadingSpy).toHaveBeenCalled();
    });

    it('should set active AddTakeoffWorkflow to None when commit button is clicked', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'setActiveAddTakeoffWorkflow');
      mockDxGridInstance();

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow).toHaveBeenCalledWith(
        AddTakeoffWorkflow.None
      );
    });

    it('should disable commit button when new row is invalid', () => {
      mockDxGridInstance();
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );

      let isDisabledResponse: boolean;
      commitButton.disableItem$.subscribe((isDisabled) => {
        isDisabledResponse = isDisabled;
      });

      activeAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      isNewRowValidSubject.next(false);

      expect(isDisabledResponse).toBeTruthy();
    });
  });

  describe('onAddTakeoffCancel', () => {
    let mockActiveAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;
    const estimate = { id: 'estimate-123' } as Estimate;

    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      mockActiveAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.None);
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ =
        mockActiveAddTakeoffWorkflowSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should cancel new row changes when cancel button is clicked', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'cancelNewRowChanges');
      mockDxGridInstance();
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      cancelButton.itemClicked({});

      expect(quantityTakeoffGridsNewRowManagementService.cancelNewRowChanges).toHaveBeenCalled();
    });

    it('should cancel new row changes when Escape key is pressed', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'cancelNewRowChanges');
      mockDxGridInstance();

      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(quantityTakeoffGridsNewRowManagementService.cancelNewRowChanges).toHaveBeenCalled();
    });

    it('should cancel new row changes when grid Escape key is pressed', () => {
      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      jest.spyOn(quantityTakeoffGridsNewRowManagementService, 'cancelNewRowChanges');
      mockDxGridInstance();

      const event = {
        event: {
          key: 'Escape',
          stopPropagation: jest.fn(),
        },
      };
      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      component.gridOptions.onKeyDown(event as any);

      expect(quantityTakeoffGridsNewRowManagementService.cancelNewRowChanges).toHaveBeenCalled();
    });

    it('should set active AddTakeoffWorkflow to None when cancel button is clicked', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'setActiveAddTakeoffWorkflow');
      mockDxGridInstance();
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );
      cancelButton.itemClicked({});

      expect(quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow).toHaveBeenCalledWith(
        AddTakeoffWorkflow.None
      );
    });

    it('should set active AddTakeoffWorkflow to None when cancel button is clicked', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'setActiveAddTakeoffWorkflow');
      mockDxGridInstance();

      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow).toHaveBeenCalledWith(
        AddTakeoffWorkflow.None
      );
    });

    it('should set active AddTakeoffWorkflow to None when cancel button is clicked', () => {
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'setActiveAddTakeoffWorkflow');
      mockDxGridInstance();

      const event = {
        event: {
          key: 'Escape',
          stopPropagation: jest.fn(),
        },
      };
      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      component.gridOptions.onKeyDown(event as any);

      expect(quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow).toHaveBeenCalledWith(
        AddTakeoffWorkflow.None
      );
    });
  });

  describe('onAddTakeoffElementClick', () => {
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            navigateToRow: jest.fn().mockResolvedValue(undefined), // Mock the promise
            isRowExpanded: jest.fn(),
            expandRow: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should do nothing if selectedRow is null', () => {
      // Arrange
      mockDxGridInstance();
      (quantityTakeoffManagerFacade.selectedRows as unknown as jest.Mock).mockReturnValue([]);

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});

      // Assert
      expect(component.itemsGrid.dxGrid.instance.navigateToRow).not.toHaveBeenCalled();
    });

    it('should do nothing if gridInstance is not available', () => {
      // Arrange
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'addElementToGrid');
      (quantityTakeoffManagerFacade.selectedRows as unknown as jest.Mock).mockReturnValue([{ id: 'row-1' }]);

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});

      // Assert
      expect(quantityTakeoffGridsCoordinatorService.addElementToGrid).not.toHaveBeenCalled();
    });

    it('should navigate to row, expand it, and dispatch action if not already expanded', fakeAsync(() => {
      // Arrange
      mockDxGridInstance();
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'addElementToGrid');
      const selectedRow = { id: 'row-123' } as QuantityTakeoffItem;
      (quantityTakeoffManagerFacade.selectedRows as unknown as jest.Mock).mockReturnValue([selectedRow]);
      (component.itemsGrid.dxGrid.instance.isRowExpanded as jest.Mock).mockImplementation((key) => {
        return key === 'row-123' ? false : true;
      }); // Row NOT expanded

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});
      tick();

      // Assert
      expect(component.itemsGrid.dxGrid.instance.navigateToRow).toHaveBeenCalledWith('row-123');
      expect(component.itemsGrid.dxGrid.instance.isRowExpanded).toHaveBeenCalledWith('row-123');
      expect(component.itemsGrid.dxGrid.instance.expandRow).toHaveBeenCalledWith('row-123');

      expect(quantityTakeoffGridsCoordinatorService.addElementToGrid).toHaveBeenCalledWith('row-123');
    }));

    it('should navigate to row and dispatch action, but NOT expand if already expanded', fakeAsync((done) => {
      // Arrange
      mockDxGridInstance();
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'addElementToGrid');
      const selectedRow = { id: 'row-123' } as QuantityTakeoffItem;
      (quantityTakeoffManagerFacade.selectedRows as unknown as jest.Mock).mockReturnValue([selectedRow]);
      (component.itemsGrid.dxGrid.instance.isRowExpanded as jest.Mock).mockImplementation((key) => {
        return key === 'row-123' ? true : false;
      }); // Row NOT expanded

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});
      tick();

      // Assert
      expect(component.itemsGrid.dxGrid.instance.navigateToRow).toHaveBeenCalledWith('row-123');
      expect(component.itemsGrid.dxGrid.instance.isRowExpanded).toHaveBeenCalledWith('row-123');
      expect(component.itemsGrid.dxGrid.instance.expandRow).not.toHaveBeenCalled();

      expect(quantityTakeoffGridsCoordinatorService.addElementToGrid).toHaveBeenCalledWith('row-123');
    }));
  });

  describe('handleManagePropertiesChanges', () => {
    let takeoffManagerLoadedSuccessSubject: Subject<any>;

    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            state: jest.fn(),
            instance: jest.fn().mockReturnValue({ endCustomLoading: jest.fn() }),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      takeoffManagerLoadedSuccessSubject = new Subject<any>();
      (quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$ as any) =
        takeoffManagerLoadedSuccessSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.areManagePropertyChangesPending = true;
      component.currentGridStateInfo = {
        columns: [],
      };
    });

    it('should add new columns to grid options based on activatedDate after manage properties changes', (done) => {
      mockDxGridInstance();

      component.gridOptions = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn' }],
      };
      const currentTime = new Date();
      const pastTime = new Date(currentTime.getTime() - 10000);
      component.activeColumnsList = [
        { id: 'existingColumn' },
        { id: 'newColumn1', activatedDate: currentTime },
        { id: 'newColumn2', activatedDate: pastTime },
      ] as PropertyInfo[];

      takeoffManagerLoadedSuccessSubject.next({});

      expect(component.gridOptions.columns).toHaveLength(3);
      expect(component.gridOptions.columns).toEqual([
        { dataField: 'existingColumn', name: 'existingColumn' },
        { dataField: 'newColumn2', name: 'newColumn2' },
        { dataField: 'newColumn1', name: 'newColumn1' },
      ]);
      done();
    });

    it('should set default view after manage properties changes', (done) => {
      mockDxGridInstance();
      const spySetDefaultView = jest.spyOn(mepGridViewsApiService, 'setDefaultView');

      component.gridOptions = {
        columns: [{ dataField: 'productName,model1', name: 'productName,model1', caption: 'Product Name' }],
      };
      const currentTime = new Date();
      const pastTime = new Date(currentTime.getTime() - 10000);
      const futureTime = new Date(currentTime.getTime() + 10000);
      component.activeColumnsList = [
        { id: 'productName,model1' },
        { id: 'anotherColumn', activatedDate: currentTime },
        { id: 'another3DColumn1,model1', activatedDate: pastTime },
        { id: 'another3DColumn2,model1', activatedDate: futureTime },
      ] as PropertyInfo[];

      takeoffManagerLoadedSuccessSubject.next({});

      const defaultView = spySetDefaultView.mock.calls[1][0];
      expect(defaultView.gridConfig.columns[0]).toEqual(
        expect.objectContaining({ dataField: 'productName,model1', name: 'productName,model1', visible: false })
      );
      expect(defaultView.gridConfig.columns[1]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn1,model1',
          name: 'another3DColumn1,model1',
          visible: true,
        })
      );
      expect(defaultView.gridConfig.columns[2]).toEqual(
        expect.objectContaining({ dataField: 'anotherColumn', name: 'anotherColumn', visible: true })
      );

      expect(defaultView.gridConfig.columns[3]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn2,model1',
          name: 'another3DColumn2,model1',
          visible: true,
        })
      );
      done();
    });

    it('should set current grid state info after manage properties changes', (done) => {
      mockDxGridInstance();
      const spySetCurrentGridState = jest.spyOn(quantityTakeoffManagerFacade, 'setCurrentGridState');

      component.gridOptions = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', caption: 'Product Name' },
          { dataField: 'anotherColumn', name: 'anotherColumn' },
        ],
      };
      component.activeColumnsList = [
        { id: 'productName,model1' },
        { id: 'anotherColumn', isHidden: true },
        { id: 'another3DColumn1,model1', activatedDate: new Date() },
        { id: 'another3DColumn2,model1', activatedDate: new Date() },
      ] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', visible: false },
          { dataField: 'anotherColumn', name: 'anotherColumn', visible: true },
        ],
      };

      takeoffManagerLoadedSuccessSubject.next(true);

      const currentGridState = spySetCurrentGridState.mock.calls[0][0];
      expect(currentGridState.columns[0]).toEqual(
        expect.objectContaining({
          dataField: 'productName,model1',
          name: 'productName,model1',
          visible: true,
          visibleIndex: 0,
        })
      );
      expect(currentGridState.columns[1]).toEqual(
        expect.objectContaining({
          dataField: 'anotherColumn',
          name: 'anotherColumn',
          visible: false,
          visibleIndex: 1,
        })
      );
      expect(currentGridState.columns[2]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn1,model1',
          name: 'another3DColumn1,model1',
          visible: true,
          visibleIndex: 2,
        })
      );
      expect(currentGridState.columns[3]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn2,model1',
          name: 'another3DColumn2,model1',
          visible: true,
          visibleIndex: 3,
        })
      );
      done();
    });

    it('should refect current grid state info on grid after manage properties changes', (done) => {
      mockDxGridInstance();
      const spyGridState = jest.spyOn(component.itemsGrid.dxGrid.instance, 'state');

      component.gridOptions = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', caption: 'Product Name' },
          { dataField: 'anotherColumn', name: 'anotherColumn' },
        ],
      };
      component.activeColumnsList = [
        { id: 'productName,model1' },
        { id: 'anotherColumn', isHidden: true },
        { id: 'another3DColumn1,model1', activatedDate: new Date() },
        { id: 'another3DColumn2,model1', activatedDate: new Date() },
      ] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', visible: false },
          { dataField: 'anotherColumn', name: 'anotherColumn', visible: true },
        ],
      };

      takeoffManagerLoadedSuccessSubject.next(true);

      const currentGridState = spyGridState.mock.calls[0][0];
      expect(currentGridState.columns[0]).toEqual(
        expect.objectContaining({ dataField: 'productName,model1', name: 'productName,model1', visible: true })
      );
      expect(currentGridState.columns[1]).toEqual(
        expect.objectContaining({ dataField: 'anotherColumn', name: 'anotherColumn', visible: false })
      );
      expect(currentGridState.columns[2]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn1,model1',
          name: 'another3DColumn1,model1',
          visible: true,
        })
      );
      expect(currentGridState.columns[3]).toEqual(
        expect.objectContaining({
          dataField: 'another3DColumn2,model1',
          name: 'another3DColumn2,model1',
          visible: true,
        })
      );
      done();
    });
    it('should use getCustomPropertyColumnConfig for custom property columns when adding new columns', (done) => {
      mockDxGridInstance();

      component.gridOptions = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn' }],
      };

      const activatedDate = new Date('2024-01-15T10:00:00.000Z');
      component.activeColumnsList = [
        { id: 'existingColumn' },
        {
          id: 'cp-001',
          name: 'Wall Thickness',
          propertyOrigin: PropertyOrigin.Custom,
          type: PropertyType.Count,
          activatedDate,
        },
      ] as PropertyInfo[];

      takeoffManagerLoadedSuccessSubject.next({});

      expect(gridConfig.getCustomPropertyColumnConfig).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'cp-001', propertyOrigin: PropertyOrigin.Custom })
      );
      expect(gridConfig.getPropertiesColumnConfiguration).not.toHaveBeenCalledWith('cp-001');
      expect(component.gridOptions.columns).toHaveLength(2);
      done();
    });

    it('should scroll grid to far right when scrollToEndAfterColumnUpdate is true', (done) => {
      // Nested afterNextRender in production code guarantees state() (column layout/widths) is
      // applied before scrollWidth() is measured — assert that ordering explicitly, since the
      // synchronous afterNextRender mock would let a flattened (un-nested) implementation pass too.
      const callOrder: string[] = [];
      const scrollToSpy = jest.fn();
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            state: jest.fn(() => callOrder.push('state')),
            instance: jest.fn().mockReturnValue({ endCustomLoading: jest.fn() }),
            getScrollable: jest.fn().mockReturnValue({
              scrollTo: (...args: unknown[]) => {
                callOrder.push('scrollTo');
                return scrollToSpy(...args);
              },
              scrollWidth: jest.fn().mockReturnValue(2000),
            }),
          },
        },
      } as any as MEPGridComponent;

      component.gridOptions = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn' }],
      };
      component.activeColumnsList = [{ id: 'existingColumn' }] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn', visible: true }],
      };
      component['scrollToEndAfterColumnUpdate'] = true;

      takeoffManagerLoadedSuccessSubject.next({});

      expect(scrollToSpy).toHaveBeenCalledWith({ left: 2000 });
      expect(callOrder).toEqual(['state', 'scrollTo']);
      expect(component['scrollToEndAfterColumnUpdate']).toBe(false);
      done();
    });

    it('should NOT scroll grid when scrollToEndAfterColumnUpdate is false', (done) => {
      const scrollToSpy = jest.fn();
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            state: jest.fn(),
            instance: jest.fn().mockReturnValue({ endCustomLoading: jest.fn() }),
            getScrollable: jest.fn().mockReturnValue({
              scrollTo: scrollToSpy,
              scrollWidth: jest.fn().mockReturnValue(2000),
            }),
          },
        },
      } as any as MEPGridComponent;

      component.gridOptions = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn' }],
      };
      component.activeColumnsList = [{ id: 'existingColumn' }] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn', visible: true }],
      };
      component['scrollToEndAfterColumnUpdate'] = false;

      takeoffManagerLoadedSuccessSubject.next({});

      expect(scrollToSpy).not.toHaveBeenCalled();
      done();
    });
  });

  describe('selectedView$', () => {
    let mockSelectedViewSubject: Subject<any>;

    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
            state: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      mockSelectedViewSubject = new Subject<any>();
      (mepGridViewsApiService.selectedView$ as jest.Mock).mockReturnValue(mockSelectedViewSubject.asObservable());

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should change grid state and add new column visible false set max visibleIndex when selectedView changes', () => {
      mockDxGridInstance();
      const spyGridState = jest.spyOn(component.itemsGrid.dxGrid.instance, 'state');
      const mockView: View = {
        id: 'view-123',
        name: 'Test View',
        gridConfig: {
          columns: [
            { dataField: 'column1', name: 'column1', visible: true, visibleIndex: 2 },
            { dataField: 'column2,modelA', name: 'column2,modelA', visible: false, visibleIndex: 5 },
          ],
        },
      };
      component.gridOptions = {
        columns: [
          {
            dataField: 'column1',
            name: 'column1',
          },
          {
            dataField: 'column2,modelA',
            name: 'column2,modelA',
          },
          {
            dataField: 'column3,modelB',
            name: 'column3,modelB',
          },
        ],
      };
      component.activeColumnsList = [
        { id: 'column1' },
        { id: 'column2,modelA' },
        { id: 'column3,modelB' },
      ] as PropertyInfo[];

      mockSelectedViewSubject.next(mockView);

      const currentGridState = spyGridState.mock.calls[0][0];
      expect(currentGridState.columns[0]).toEqual(
        expect.objectContaining({ dataField: 'column1', name: 'column1', visible: true, visibleIndex: 2 })
      );
      expect(currentGridState.columns[1]).toEqual(
        expect.objectContaining({
          dataField: 'column2,modelA',
          name: 'column2,modelA',
          visible: false,
          visibleIndex: 5,
        })
      );
      expect(currentGridState.columns[2]).toEqual(
        expect.objectContaining({
          dataField: 'column3,modelB',
          name: 'column3,modelB',
          visible: false,
          visibleIndex: 6,
        })
      );
    });

    it('should set current grid state info when selectedView changes', () => {
      mockDxGridInstance();
      const spySetCurrentGridState = jest.spyOn(quantityTakeoffManagerFacade, 'setCurrentGridState');
      const mockView: View = {
        id: 'view-123',
        name: 'Test View',
        gridConfig: {
          columns: [
            { dataField: 'column1', name: 'column1', visible: false },
            { dataField: 'column2,modelA', name: 'column2,modelA', visible: true },
          ],
        },
      };
      component.gridOptions = {
        columns: [
          {
            dataField: 'column1',
            name: 'column1',
          },
          {
            dataField: 'column2,modelA',
            name: 'column2,modelA',
          },
        ],
      };
      component.activeColumnsList = [{ id: 'column1' }, { id: 'column2,modelA' }] as PropertyInfo[];

      mockSelectedViewSubject.next(mockView);

      const currentGridState = spySetCurrentGridState.mock.calls[0][0];
      expect(currentGridState.columns[0]).toEqual(
        expect.objectContaining({ dataField: 'column1', name: 'column1', visible: false })
      );
      expect(currentGridState.columns[1]).toEqual(
        expect.objectContaining({ dataField: 'column2,modelA', name: 'column2,modelA', visible: true })
      );
    });

    it('should update active columns list when selectedView changes', () => {
      mockDxGridInstance();
      const mockView: View = {
        id: 'view-123',
        name: 'Test View',
        gridConfig: {
          columns: [
            { dataField: 'column1', name: 'column1', visible: true, visibleIndex: 1 },
            { dataField: 'column2,modelA', name: 'column2,modelA', visible: false, visibleIndex: 0 },
          ],
        },
      };
      component.gridOptions = {
        columns: [
          {
            dataField: 'column1',
            name: 'column1',
          },
          {
            dataField: 'column2,modelA',
            name: 'column2,modelA',
          },
          {
            dataField: 'column3,modelB',
            name: 'column3,modelB',
          },
        ],
      };
      component.activeColumnsList = [
        { id: 'column1' },
        { id: 'column2,modelA' },
        { id: 'column3,modelB' },
      ] as PropertyInfo[];

      mockSelectedViewSubject.next(mockView);

      expect(component.activeColumnsList[0]).toEqual(expect.objectContaining({ id: 'column2,modelA', isHidden: true }));
      expect(component.activeColumnsList[1]).toEqual(expect.objectContaining({ id: 'column1', isHidden: false }));
      expect(component.activeColumnsList[2]).toEqual(expect.objectContaining({ id: 'column3,modelB', isHidden: true }));
    });
  });

  describe('activeAddTakeoffWorkflow$', () => {
    let mockActiveAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;

    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      mockActiveAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.AddItem);
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ =
        mockActiveAddTakeoffWorkflowSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should change grid editing mode as when active add takeoff workflow changed AddItem to None', () => {
      mockDxGridInstance();
      mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.None);

      expect(component.itemsGrid.dxGrid.instance.option).toHaveBeenCalledWith('editing.mode', 'cell');
    });

    describe('Toolbar button visibility', () => {
      [AddTakeoffWorkflow.AddItem, AddTakeoffWorkflow.AddElement, AddTakeoffWorkflow.None].forEach((workflow) => {
        it(`should ${workflow === AddTakeoffWorkflow.None ? 'show' : 'hide'} add takeoff element button when workflow is ${workflow}`, (done) => {
          const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'addTakeoffElementButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          addTakeoffElementButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow !== AddTakeoffWorkflow.None);
            done();
          });
        });

        it(`should ${workflow === AddTakeoffWorkflow.None ? 'show' : 'hide'} delete item button when workflow is ${workflow}`, (done) => {
          const deleteItemButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'deleteItemButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          deleteItemButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow !== AddTakeoffWorkflow.None);
            done();
          });
        });

        it(`should ${workflow === AddTakeoffWorkflow.None ? 'show' : 'hide'} download takeoff data button when workflow is ${workflow}`, (done) => {
          const downloadTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'downloadTakeoffDataButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          downloadTakeoffDataButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow !== AddTakeoffWorkflow.None);
            done();
          });
        });

        it(`should ${workflow === AddTakeoffWorkflow.None ? 'show' : 'hide'} add takeoff button when workflow is ${workflow}`, (done) => {
          const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'addTakeoffButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          addTakeoffButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow !== AddTakeoffWorkflow.None);
            done();
          });
        });

        it(`should ${workflow === AddTakeoffWorkflow.None ? 'hide' : 'show'} cancel add takeoff button when workflow is ${workflow}`, (done) => {
          const cancelAddTakeoffButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'cancelAddTakeoffButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          cancelAddTakeoffButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow === AddTakeoffWorkflow.None);
            done();
          });
        });

        it(`should ${workflow === AddTakeoffWorkflow.None ? 'hide' : 'show'} commit add takeoff button when workflow is ${workflow}`, (done) => {
          const commitAddTakeoffButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'commitAddTakeoffButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          commitAddTakeoffButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow === AddTakeoffWorkflow.None);
            done();
          });
        });
      });
    });

    describe('Merge Takeoff Items feature flag', () => {
      describe('when feature flag is disabled', () => {
        it('should hide button when workflow is None', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.None);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(true);
            done();
          });
        });

        it('should hide button when workflow is AddItem', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(true);
            done();
          });
        });

        it('should hide button when workflow is AddElement', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          mockActiveAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddElement);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(true);
            done();
          });
        });
      });

      describe('when feature flag is enabled', () => {
        let localFixture: ComponentFixture<TakeoffItemGridComponent>;
        let localComponent: TakeoffItemGridComponent;
        let localMockActiveWorkflowSubject: BehaviorSubject<AddTakeoffWorkflow>;

        beforeEach(() => {
          // Arrange - Enable feature flag by updating the mock
          const enabledFlagSignal = signal(true);
          const localFeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
          localFeatureFlagsApi.getFlagStatus = jest.fn().mockReturnValue(enabledFlagSignal);

          // Reinitialize to pick up the enabled feature flag
          const estimate = { id: 'estimate-123' } as Estimate;
          const dataSource = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockImplementation(() => []),
          } as unknown as DataSource;

          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
          estimatesApi.selectedEstimate$ = of(estimate);
          gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
          gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

          localMockActiveWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.None);
          const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
          (quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$ as any) =
            localMockActiveWorkflowSubject.asObservable();

          localFixture = TestBed.createComponent(TakeoffItemGridComponent);
          localComponent = localFixture.componentInstance;
          localFixture.detectChanges();
        });

        it('should show button when workflow is None', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          localMockActiveWorkflowSubject.next(AddTakeoffWorkflow.None);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(false);
            done();
          });
        });

        it('should hide button when workflow is AddItem', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          localMockActiveWorkflowSubject.next(AddTakeoffWorkflow.AddItem);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(true);
            done();
          });
        });

        it('should hide button when workflow is AddElement', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Act
          localMockActiveWorkflowSubject.next(AddTakeoffWorkflow.AddElement);

          // Assert
          mergeTakeoffItemsButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(true);
            done();
          });
        });

        it('should disable button when less than 2 takeoff items are selected', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit (Subject doesn't replay)
          mergeTakeoffItemsButton.disableItem$.pipe(take(1)).subscribe((isDisabled) => {
            expect(isDisabled).toBe(true);
            done();
          });

          // Only 1 item selected (not enough for merge)
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: '1', parentId: null } as QuantityTakeoffItem,
          ]);
        });

        it('should enable button when 2+ takeoff items are selected', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit
          mergeTakeoffItemsButton.disableItem$.pipe(take(1)).subscribe((isDisabled) => {
            expect(isDisabled).toBe(false);
            done();
          });

          // 2 items selected (enough for merge)
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: '1', parentId: null } as QuantityTakeoffItem,
            { id: '2', parentId: null } as QuantityTakeoffItem,
          ]);
        });

        it('should show enabled tooltip when 2+ takeoff items are selected', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit
          mergeTakeoffItemsButton.tooltipText$.pipe(take(1)).subscribe(() => {
            expect(translocoService.translate).toHaveBeenCalledWith(
              'quantityTakeoffFeature.mergeTakeoff.toolbarIconEnabledTooltip'
            );
            done();
          });

          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: '1', parentId: null } as QuantityTakeoffItem,
            { id: '2', parentId: null } as QuantityTakeoffItem,
          ]);
        });

        it('should show disabled tooltip when less than 2 items selected', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit
          mergeTakeoffItemsButton.tooltipText$.pipe(take(1)).subscribe(() => {
            expect(translocoService.translate).toHaveBeenCalledWith(
              'quantityTakeoffFeature.mergeTakeoff.toolbarIconDisabledTooltip'
            );
            done();
          });

          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: '1', parentId: null } as QuantityTakeoffItem,
          ]);
        });

        it('should enable button when elements are in state but 2+ items without parentId exist', (done) => {
          // Arrange - This tests that elements in state are filtered out
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit
          mergeTakeoffItemsButton.disableItem$.pipe(take(1)).subscribe((isDisabled) => {
            expect(isDisabled).toBe(false);
            done();
          });

          // 2 items + 1 element - button should be enabled because we have 2 items
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: '1', parentId: null } as QuantityTakeoffItem,
            { id: '2', parentId: null } as QuantityTakeoffItem,
            { id: 'elem1', parentId: 'some-parent' } as QuantityTakeoffItem,
          ]);
        });

        it('should disable button when only elements are selected', (done) => {
          // Arrange
          const mergeTakeoffItemsButton = localComponent.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'mergeTakeoffItemsButton'
          );

          // Subscribe first, then emit
          mergeTakeoffItemsButton.disableItem$.pipe(take(1)).subscribe((isDisabled) => {
            expect(isDisabled).toBe(true);
            done();
          });

          // Only elements, no items
          (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([
            { id: 'elem1', parentId: 'parent1' } as QuantityTakeoffItem,
            { id: 'elem2', parentId: 'parent2' } as QuantityTakeoffItem,
          ]);
        });
      });

      it('should have button disabled when no rows selected', (done) => {
        // Arrange
        const mergeTakeoffItemsButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'mergeTakeoffItemsButton'
        );

        // Subscribe first, then emit
        mergeTakeoffItemsButton.disableItem$.pipe(take(1)).subscribe((isDisabled) => {
          expect(isDisabled).toBe(true);
          done();
        });

        (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
      });

      it('should have correct disabled tooltip text when no rows selected', (done) => {
        // Arrange
        const mergeTakeoffItemsButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'mergeTakeoffItemsButton'
        );

        // Subscribe first, then emit
        mergeTakeoffItemsButton.tooltipText$.pipe(take(1)).subscribe(() => {
          expect(translocoService.translate).toHaveBeenCalledWith(
            'quantityTakeoffFeature.mergeTakeoff.toolbarIconDisabledTooltip'
          );
          done();
        });

        (quantityTakeoffManagerFacade.selectedRows$ as Subject<QuantityTakeoffItem[]>).next([]);
      });
    });
  });

  describe('addTakeoffEntryResponse$', () => {
    let mockAddTakeoffEntryResponseSubject: Subject<{ isSuccess: boolean }>;
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            cancelEditData: jest.fn(),
            instance: jest.fn().mockReturnValue({ endCustomLoading: jest.fn() }),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      mockAddTakeoffEntryResponseSubject = new Subject<{ isSuccess: boolean }>();
      quantityTakeoffManagerFacade.addTakeoffEntryResponse$ = mockAddTakeoffEntryResponseSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should show success toast on successful add takeoff entry response', fakeAsync(() => {
      mockDxGridInstance();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
        if (key === 'quantityTakeoffFeature.addTakeoff.addTakeoffEntrySuccessMessage') {
          return 'Quantity takeoff item added successfully.';
        }
      });

      mockAddTakeoffEntryResponseSubject.next({ isSuccess: true });
      tick();

      expect(toastService.success).toHaveBeenCalledWith('Quantity takeoff item added successfully.');
    }));

    it('should call reloadAnnotationGroups on successful add takeoff entry', fakeAsync(() => {
      mockDxGridInstance();

      // Mock takeoffItems with reload method
      component.takeoffItems = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([{ id: 'item1' }]),
      } as any;

      // Spy on annotationsApi.reloadAnnotationGroups
      const annotationsApiService = TestBed.inject(AnnotationsApi);
      jest.spyOn(annotationsApiService, 'reloadAnnotationGroups');

      // Clear any previous calls
      jest.clearAllMocks();

      // Trigger successful add takeoff entry
      mockAddTakeoffEntryResponseSubject.next({ isSuccess: true });

      // Wait for async operations including the reload promise
      tick();

      // Verify reloadAnnotationGroups was called
      expect(annotationsApiService.reloadAnnotationGroups).toHaveBeenCalled();
    }));

    it('should show error toast on failed add takeoff entry response', () => {
      mockDxGridInstance();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
        if (key === 'quantityTakeoffFeature.addTakeoff.addTakeoffEntryFailureMessage') {
          return 'Failed to add quantity takeoff item.';
        }
      });

      mockAddTakeoffEntryResponseSubject.next({ isSuccess: false });

      expect(toastService.error).toHaveBeenCalledWith('Failed to add quantity takeoff item.');
    });
  });

  describe('onColumnConfigurationApplied', () => {
    const mockDxGridInstance = () => {
      component.itemsGrid = {
        dxGrid: {
          instance: {
            state: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.areManagePropertyChangesPending = false;
    });

    it('should update active 3D model properties when columns are added while columns are changed', () => {
      mockDxGridInstance();

      component.previousActiveColumnsList = [{ id: 'column1' }] as PropertyInfo[];

      const activatedDate = new Date();
      component.onColumnConfigurationApplied([
        { id: 'column1', activatedDate },
        { id: 'column2,column2PSet_modelA', modelId: 'modelA', type: PropertyType.Number, activatedDate },
        { id: 'column3,column3PSet_modelA', modelId: 'modelA', type: PropertyType.StringValue, activatedDate },
      ] as PropertyInfo[]);

      expect(gridConfig.updateActivePropertiesInModelsList).toHaveBeenCalledWith([
        {
          jobModelId: 'modelA',
          activeProperties: [
            {
              propertyName: 'column2',
              propertyType: PropertyType.Number,
              pSetName: 'column2PSet',
              activatedDate,
            },
            {
              propertyName: 'column3',
              propertyType: PropertyType.StringValue,
              pSetName: 'column3PSet',
              activatedDate,
            },
          ],
        },
      ] as ActivePropertiesInfo[]);
      expect(modelsApi.updateModels).toHaveBeenCalledWith([
        {
          id: 'modelA',
          fieldName: 'activeProperties',
          updatedValue: [
            {
              propertyName: 'column2',
              propertyType: PropertyType.Number,
              pSetName: 'column2PSet',
              activatedDate,
            },
            {
              propertyName: 'column3',
              propertyType: PropertyType.StringValue,
              pSetName: 'column3PSet',
              activatedDate,
            },
          ],
        },
      ]);
      expect(component.areManagePropertyChangesPending).toBe(true);
      expect(component.previousActiveColumnsList).toEqual(component.activeColumnsList);
    });

    it('should update active 3D model properties when some columns are hidden while columns are changed', () => {
      mockDxGridInstance();

      component.previousActiveColumnsList = [
        { id: 'column1' },
        { id: 'column2,column2PSet_modelA' },
        { id: 'column3,column3PSet_modelA' },
      ] as PropertyInfo[];

      const activatedDate = new Date();
      component.onColumnConfigurationApplied([
        { id: 'column1', activatedDate },
        { id: 'column2,column2PSet_modelA', modelId: 'modelA', type: PropertyType.Number, activatedDate },
        {
          id: 'column3,column3PSet_modelA',
          modelId: 'modelA',
          type: PropertyType.StringValue,
          activatedDate,
          isHidden: true,
        },
      ] as PropertyInfo[]);

      expect(gridConfig.updateActivePropertiesInModelsList).toHaveBeenCalledWith([
        {
          jobModelId: 'modelA',
          activeProperties: [
            {
              propertyName: 'column2',
              propertyType: PropertyType.Number,
              pSetName: 'column2PSet',
              activatedDate,
            },
            {
              propertyName: 'column3',
              propertyType: PropertyType.StringValue,
              pSetName: 'column3PSet',
              activatedDate,
            },
          ],
        },
      ] as ActivePropertiesInfo[]);
      expect(modelsApi.updateModels).toHaveBeenCalledWith([
        {
          id: 'modelA',
          fieldName: 'activeProperties',
          updatedValue: [
            {
              propertyName: 'column2',
              propertyType: PropertyType.Number,
              pSetName: 'column2PSet',
              activatedDate,
            },
            {
              propertyName: 'column3',
              propertyType: PropertyType.StringValue,
              pSetName: 'column3PSet',
              activatedDate,
            },
          ],
        },
      ]);
      expect(component.areManagePropertyChangesPending).toBe(true);
      expect(component.previousActiveColumnsList).toEqual(component.activeColumnsList);
    });

    it('should not update active 3D model properties when there are no changes', () => {
      mockDxGridInstance();

      component.previousActiveColumnsList = [
        { id: 'column1' },
        { id: 'column2,column2PSet_modelA' },
        { id: 'column3,column3PSet_modelA' },
      ] as PropertyInfo[];

      const activatedDate = new Date();
      component.onColumnConfigurationApplied([
        { id: 'column1', activatedDate },
        { id: 'column2,column2PSet_modelA', modelId: 'modelA', type: PropertyType.Number, activatedDate },
        { id: 'column3,column3PSet_modelA', modelId: 'modelA', type: PropertyType.StringValue, activatedDate },
      ] as PropertyInfo[]);

      expect(gridConfig.updateActivePropertiesInModelsList).not.toHaveBeenCalled();
      expect(modelsApi.updateModels).not.toHaveBeenCalled();
      expect(component.areManagePropertyChangesPending).toBe(false);
    });

    it('should dispatch saveCustomProperties and show success toast when new custom properties are added', () => {
      mockDxGridInstance();

      const saveSuccessSubject = new Subject<any>();
      (customPropertiesFacade as any).saveCustomPropertiesSuccess$ = saveSuccessSubject.asObservable();
      (customPropertiesFacade as any).saveCustomPropertiesFailure$ = EMPTY;

      const activatedDate = new Date('2024-01-15T10:00:00.000Z');
      component.previousActiveColumnsList = [{ id: 'column1' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([
        {
          id: 'cp-001',
          name: 'Wall Thickness',
          propertyOrigin: PropertyOrigin.Custom,
          type: PropertyType.Count,
          activatedDate,
        } as PropertyInfo,
      ]);

      saveSuccessSubject.next({ customProperties: [] });

      expect(customPropertiesFacade.saveCustomProperties).toHaveBeenCalledWith([
        expect.objectContaining({ id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '' }),
      ]);
      expect(toastService.success).toHaveBeenCalled();
      expect(component.areManagePropertyChangesPending).toBe(true);
    });

    it('should rollback new custom properties and show error toast when save fails', () => {
      mockDxGridInstance();

      const saveFailureSubject = new Subject<any>();
      (customPropertiesFacade as any).saveCustomPropertiesSuccess$ = EMPTY;
      (customPropertiesFacade as any).saveCustomPropertiesFailure$ = saveFailureSubject.asObservable();

      component.previousActiveColumnsList = [{ id: 'column1' }] as PropertyInfo[];
      component.gridOptions = {
        ...component.gridOptions,
        columns: [{ name: 'column1', dataField: 'column1' } as any],
      };

      component.onColumnConfigurationApplied([
        { id: 'column1', name: 'Column 1', propertyOrigin: PropertyOrigin.Model3D } as any,
        {
          id: 'cp-new',
          name: 'New Custom Prop',
          propertyOrigin: PropertyOrigin.Custom,
          type: PropertyType.Count,
        } as any,
      ]);

      saveFailureSubject.next({ error: 'fail' });

      // cp-new was not in gridOptions.columns, so it should be rolled back
      expect(component.activeColumnsList.some((col) => col.id === 'cp-new')).toBe(false);
      expect(toastService.error).toHaveBeenCalled();
      expect(component.areManagePropertyChangesPending).toBe(true);
    });

    it('should finalize column configuration immediately when there are no custom properties', () => {
      mockDxGridInstance();

      component.previousActiveColumnsList = [{ id: 'column1' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([
        { id: 'column1', activatedDate: new Date() },
        { id: 'column2,column2PSet_modelA', modelId: 'modelA', type: PropertyType.Number, activatedDate: new Date() },
      ] as PropertyInfo[]);

      // No custom properties → finalizeColumnConfigurationChange called directly
      expect(customPropertiesFacade.saveCustomProperties).not.toHaveBeenCalled();
      expect(component.areManagePropertyChangesPending).toBe(true);
    });

    it('should skip save and finalize immediately when all custom properties already exist in gridOptions', () => {
      mockDxGridInstance();

      // cp-existing is already persisted — present in gridOptions.columns
      component.gridOptions = {
        ...component.gridOptions,
        columns: [
          { name: 'column1', dataField: 'column1' } as any,
          { name: 'cp-existing', dataField: 'cp-existing.value' } as any,
        ],
      };

      component.previousActiveColumnsList = [{ id: 'column1' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([
        { id: 'column1', activatedDate: new Date() } as PropertyInfo,
        {
          id: 'cp-existing',
          name: 'Existing Custom Prop',
          propertyOrigin: PropertyOrigin.Custom,
          type: PropertyType.Count,
          activatedDate: new Date(),
        } as PropertyInfo,
      ]);

      // All custom properties are already in gridOptions — no save needed
      expect(customPropertiesFacade.saveCustomProperties).not.toHaveBeenCalled();
      expect(component.areManagePropertyChangesPending).toBe(true);
    });

    it('should remove newly activated properties from inactiveColumnsList to prevent duplicates on next open', () => {
      // Arrange: parent starts with 3 inactive properties (stale in-memory state from initial load)
      component.inactiveColumnsList = [{ id: 'prop1' }, { id: 'prop2' }, { id: 'prop3' }] as PropertyInfo[];

      // previousActiveColumnsList has 1 property; updatedActive has 2 (prop2 was just activated)
      component.previousActiveColumnsList = [{ id: 'existingProp' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([
        { id: 'existingProp' },
        { id: 'prop2' }, // newly activated from inactive list
      ] as PropertyInfo[]);

      // prop2 must be removed from inactiveColumnsList; prop1 and prop3 remain
      expect(component.inactiveColumnsList).toEqual([{ id: 'prop1' }, { id: 'prop3' }]);
    });

    it('should leave inactiveColumnsList unchanged when no activated properties overlap with it', () => {
      component.inactiveColumnsList = [{ id: 'prop1' }, { id: 'prop2' }] as PropertyInfo[];
      component.previousActiveColumnsList = [{ id: 'existingProp' }] as PropertyInfo[];

      // updatedActive adds a brand-new column that was never in inactiveColumnsList
      component.onColumnConfigurationApplied([{ id: 'existingProp' }, { id: 'brandNewProp' }] as PropertyInfo[]);

      expect(component.inactiveColumnsList).toEqual([{ id: 'prop1' }, { id: 'prop2' }]);
    });

    it('should remove all inactive properties when all of them are activated at once', () => {
      component.inactiveColumnsList = [{ id: 'prop1' }, { id: 'prop2' }] as PropertyInfo[];
      component.previousActiveColumnsList = [{ id: 'existingProp' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([
        { id: 'existingProp' },
        { id: 'prop1' },
        { id: 'prop2' },
      ] as PropertyInfo[]);

      expect(component.inactiveColumnsList).toEqual([]);
    });

    it('should sync previousInactiveColumnsList to match the updated inactiveColumnsList after activation', () => {
      component.inactiveColumnsList = [{ id: 'prop1' }, { id: 'prop2' }, { id: 'prop3' }] as PropertyInfo[];
      component.previousActiveColumnsList = [{ id: 'existingProp' }] as PropertyInfo[];

      component.onColumnConfigurationApplied([{ id: 'existingProp' }, { id: 'prop1' }] as PropertyInfo[]);

      // previousInactiveColumnsList must reflect the post-activation state so
      // onManagePropertiesDialogClosed restores to the correct snapshot
      expect(component.previousInactiveColumnsList).toEqual([{ id: 'prop2' }, { id: 'prop3' }]);
    });
  });

  describe('constructor subscriptions', () => {
    let clearRowsSelectionSubject: Subject<void>;

    const mockItemsGridWithDeselectAll = () =>
      ({
        dxGrid: { instance: { deselectAll: jest.fn() as any } },
      }) as MEPGridComponent;

    beforeEach(() => {
      clearRowsSelectionSubject = new Subject<void>();
      (quantityTakeoffManagerFacade.clearRowsSelection$ as any) = clearRowsSelectionSubject.asObservable();

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-1' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn(),
        items: jest.fn().mockReturnValue([]),
      } as any);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      // ✅ Recreate AFTER swapping subjects so the constructor subscribes to the new observables
      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should call deselectAll when clearRowsSelection$ emits', () => {
      component.itemsGrid = mockItemsGridWithDeselectAll();
      clearRowsSelectionSubject.next();
      expect(component.itemsGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
    });

    it('should call deselectAll on every clearRowsSelection$ emission', () => {
      component.itemsGrid = mockItemsGridWithDeselectAll();
      clearRowsSelectionSubject.next();
      clearRowsSelectionSubject.next();
      expect(component.itemsGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(2);
    });
  });

  describe('deleteTakeoffItems', () => {
    let afterClosedSubject: Subject<boolean>;
    let deleteTakeoffEntriesResponseSubject: Subject<{ isSuccess: boolean }>;
    let dataSource: DataSource;

    // Drains native Promise microtasks that fakeAsync/tick cannot reach.
    // deleteRowFromGrid is async and uses two awaits before calling deleteTakeoffEntries,
    // so we need at least one event-loop turn after triggering the dialog confirmation.
    const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

    const mockDxGridInstance = () => {
      dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource;
      component.takeoffItems = dataSource;

      component.itemsGrid = {
        dxGrid: {
          instance: {
            byKey: jest.fn().mockResolvedValue({ id: 'parent-1', parentId: undefined }),
            instance: jest.fn(() => ({
              beginCustomLoading: jest.fn(),
              endCustomLoading: jest.fn(),
            })),
            deselectAll: jest.fn(),
          },
          dataSource,
        },
      } as unknown as MEPGridComponent;
    };

    const clickDeleteButton = () => {
      const deleteButton = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
      deleteButton.itemClicked({});
    };

    beforeEach(() => {
      deleteTakeoffEntriesResponseSubject = new Subject<{ isSuccess: boolean }>();
      afterClosedSubject = new Subject<boolean>();

      // Wire up the facade mocks needed by the delete flow
      (quantityTakeoffManagerFacade as any).deleteTakeoffEntries = jest.fn();
      (quantityTakeoffManagerFacade as any).deleteTakeoffEntriesResponse$ =
        deleteTakeoffEntriesResponseSubject.asObservable();
      dialogService.customDialog = jest.fn().mockReturnValue({ afterClosed$: afterClosedSubject.asObservable() });

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as Estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;

      // Bypass the async initializeGridWithEstimateData to prevent background microtask noise
      jest.spyOn(component as any, 'initializeGridWithEstimateData').mockResolvedValue(undefined);
      fixture.detectChanges();
      // Synchronously populate gridOptions.toolbarOptions.items
      component['setUpGridOptions']();
    });

    it('should open a confirmation dialog when delete button is clicked', () => {
      mockDxGridInstance();

      clickDeleteButton();

      expect(dialogService.customDialog).toHaveBeenCalledTimes(1);
    });

    it('should translate dialog title, primary button, secondary button, and message', () => {
      mockDxGridInstance();

      clickDeleteButton();

      expect(translocoService.translate).toHaveBeenCalledWith(
        'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffHeader'
      );
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.deleteTakeoff.delete');
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.cancel');
      expect(translocoService.translate).toHaveBeenCalledWith(
        'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffMessage'
      );
    });

    it('should not delete when dialog is dismissed', () => {
      mockDxGridInstance();

      clickDeleteButton();
      afterClosedSubject.next(false);

      expect(quantityTakeoffManagerFacade.deleteTakeoffEntries).not.toHaveBeenCalled();
    });

    it('should call deleteTakeoffEntries when dialog is confirmed with item rows', async () => {
      mockDxGridInstance();

      const selectedItem: QuantityTakeoffItem = { id: 'item-1', parentId: undefined, itemDescription: '' } as any;
      quantityTakeoffManagerFacade.selectedRows.mockReturnValue([selectedItem]);

      clickDeleteButton();
      afterClosedSubject.next(true);
      // deleteRowFromGrid is async because computeUpdatedParents is awaited.
      await flush();

      expect(quantityTakeoffManagerFacade.deleteTakeoffEntries).toHaveBeenCalledWith([selectedItem], []);
    });

    it('should call deleteTakeoffEntries with element rows and updated parents when dialog is confirmed', async () => {
      mockDxGridInstance();

      const selectedElement: QuantityTakeoffItem = {
        id: 'element-1',
        parentId: 'parent-1',
        itemDescription: '',
      } as any;
      const updatedParent: QuantityTakeoffItem = { id: 'parent-1', parentId: undefined, itemDescription: '' } as any;
      quantityTakeoffManagerFacade.selectedRows.mockReturnValue([selectedElement]);
      const dataSourceConfig = TestBed.inject(TakeoffItemDataSourceConfig);
      (dataSourceConfig.updateParentAfterElementChange as jest.Mock).mockResolvedValue(updatedParent);

      clickDeleteButton();
      afterClosedSubject.next(true);
      await flush();

      expect(quantityTakeoffManagerFacade.deleteTakeoffEntries).toHaveBeenCalledWith(
        [selectedElement],
        [updatedParent]
      );
    });

    it('should show success toast, reload data source, and clear selection when delete succeeds', async () => {
      mockDxGridInstance();

      const selectedItem: QuantityTakeoffItem = { id: 'item-1', parentId: undefined, itemDescription: '' } as any;
      quantityTakeoffManagerFacade.selectedRows.mockReturnValue([selectedItem]);

      clickDeleteButton();
      afterClosedSubject.next(true);
      // Wait for deleteRowFromGrid's awaits so the response subscription is set up
      await flush();

      deleteTakeoffEntriesResponseSubject.next({ isSuccess: true });
      // Wait for handleDeleteResponse's reload().then(...)
      await flush();

      expect(dataSource.reload).toHaveBeenCalled();
      expect(annotationsApi.reloadAnnotationGroups).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalled();
      expect(quantityTakeoffManagerFacade.clearRowsSelection).toHaveBeenCalled();
    });

    it('should show error toast and not reload when delete fails', async () => {
      mockDxGridInstance();

      const selectedItem: QuantityTakeoffItem = { id: 'item-1', parentId: undefined, itemDescription: '' } as any;
      quantityTakeoffManagerFacade.selectedRows.mockReturnValue([selectedItem]);

      clickDeleteButton();
      afterClosedSubject.next(true);
      await flush();

      deleteTakeoffEntriesResponseSubject.next({ isSuccess: false });

      expect(toastService.error).toHaveBeenCalled();
      expect(dataSource.reload).not.toHaveBeenCalled();
    });

    it('should partition item rows and orphan element rows correctly', async () => {
      mockDxGridInstance();

      const itemRow: QuantityTakeoffItem = { id: 'item-1', parentId: undefined, itemDescription: '' } as any;
      const elementOfItem: QuantityTakeoffItem = { id: 'element-1', parentId: 'item-1', itemDescription: '' } as any;
      const orphanElement: QuantityTakeoffItem = {
        id: 'element-2',
        parentId: 'other-parent',
        itemDescription: '',
      } as any;
      quantityTakeoffManagerFacade.selectedRows.mockReturnValue([itemRow, elementOfItem, orphanElement]);

      const dataSourceConfig = TestBed.inject(TakeoffItemDataSourceConfig);
      const updatedParent: QuantityTakeoffItem = {
        id: 'other-parent',
        parentId: undefined,
        itemDescription: '',
      } as any;
      (dataSourceConfig.updateParentAfterElementChange as jest.Mock).mockResolvedValue(updatedParent);

      clickDeleteButton();
      afterClosedSubject.next(true);
      await flush();

      // elementOfItem excluded because its parent is in itemRows; orphanElement kept as element row
      expect(quantityTakeoffManagerFacade.deleteTakeoffEntries).toHaveBeenCalledWith(
        [itemRow, orphanElement],
        [updatedParent]
      );
    });
  });

  describe('onMergeTakeoffItems', () => {
    let mergeTakeoffItemsResponseSubject: Subject<{ isSuccess: boolean }>;
    let dataSource: DataSource;

    // Drains native Promise microtasks that fakeAsync/tick cannot reach.
    const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

    const mergePayload: IMergeTakeoffItemsPayload = {
      description: 'Merged Item',
      itemType: 'type',
    };

    beforeEach(() => {
      mergeTakeoffItemsResponseSubject = new Subject<{ isSuccess: boolean }>();
      (quantityTakeoffManagerFacade as any).mergeTakeoffItems = jest.fn();
      (quantityTakeoffManagerFacade as any).mergeTakeoffItemsResponse$ =
        mergeTakeoffItemsResponseSubject.asObservable();

      dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as Estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      jest.spyOn(component as any, 'initializeGridWithEstimateData').mockResolvedValue(undefined);
      fixture.detectChanges();
      component.takeoffItems = dataSource;
    });

    it('should dispatch mergeTakeoffItems with the given payload', () => {
      component.onMergeTakeoffItems(mergePayload);

      expect(quantityTakeoffManagerFacade.mergeTakeoffItems).toHaveBeenCalledWith(mergePayload);
    });

    it('should show success toast, reload the data source, and clear selection when merge succeeds', async () => {
      component.onMergeTakeoffItems(mergePayload);

      mergeTakeoffItemsResponseSubject.next({ isSuccess: true });
      await flush();

      expect(dataSource.reload).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalled();
      expect(quantityTakeoffManagerFacade.clearRowsSelection).toHaveBeenCalled();
    });

    it('should show error toast and not reload when merge fails', () => {
      component.onMergeTakeoffItems(mergePayload);

      mergeTakeoffItemsResponseSubject.next({ isSuccess: false });

      expect(toastService.error).toHaveBeenCalled();
      expect(dataSource.reload).not.toHaveBeenCalled();
    });
  });

  describe('appendCustomProperties', () => {
    const setupComponent = (customProperties: PsetDefinition[] = []) => {
      Object.defineProperty(customPropertiesFacade, 'customProperties', {
        value: signal(customProperties),
        writable: true,
        configurable: true,
      });
      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('should add custom property columns from the facade signal on ngOnInit', () => {
      const cp: PsetDefinition = {
        id: 'cp-001',
        propertyName: 'Wall Thickness',
        pSetName: 'Custom',
        propertyType: 1 as any,
        activatedDate: new Date(),
      };
      setupComponent([cp]);

      const col = component.activeColumnsList.find((c) => c.id === 'cp-001');
      expect(col).toBeDefined();
      expect(col?.propertyOrigin).toBe(PropertyOrigin.Custom);
      expect(col?.name).toBe('Wall Thickness');
    });

    it('should map propertyType and activatedDate from PsetDefinition', () => {
      const activatedDate = new Date('2024-05-01');
      const cp: PsetDefinition = {
        id: 'cp-002',
        propertyName: 'Pipe Diameter',
        pSetName: '',
        propertyType: 2 as any,
        activatedDate,
      };
      setupComponent([cp]);

      const col = component.activeColumnsList.find((c) => c.id === 'cp-002')!;
      expect(col.type).toBe(2);
      expect(col.activatedDate).toBe(activatedDate);
    });

    it('should add all custom properties when multiple are returned by the facade', () => {
      const cp1: PsetDefinition = {
        id: 'cp-A',
        propertyName: 'PropA',
        pSetName: '',
        propertyType: 1 as any,
        activatedDate: new Date(),
      };
      const cp2: PsetDefinition = {
        id: 'cp-B',
        propertyName: 'PropB',
        pSetName: '',
        propertyType: 1 as any,
        activatedDate: new Date(),
      };
      setupComponent([cp1, cp2]);

      const customCols = component.activeColumnsList.filter((c) => c.propertyOrigin === PropertyOrigin.Custom);
      expect(customCols.length).toBe(2);
      expect(customCols.some((c) => c.id === 'cp-A')).toBe(true);
      expect(customCols.some((c) => c.id === 'cp-B')).toBe(true);
    });

    it('should not add any custom property columns when the facade returns an empty array', () => {
      setupComponent([]);

      expect(component.activeColumnsList.filter((c) => c.propertyOrigin === PropertyOrigin.Custom)).toHaveLength(0);
    });
  });

  describe('appendMergedProperties', () => {
    const setupComponent = (mergedProperties: MergePropertiesDetail[] = []) => {
      Object.defineProperty(mergePropertiesFacade, 'mergedProperties', {
        value: signal(mergedProperties),
        writable: true,
        configurable: true,
      });
      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('should add merged property columns from the facade signal on ngOnInit', () => {
      const mp: MergePropertiesDetail = {
        id: 'mp-001',
        jobId: 'job-1',
        name: 'Combined Length',
        isActive: true,
        dataType: 'LengthMeasure',
        activatedDate: new Date(),
        sources: [],
      };
      setupComponent([mp]);

      const col = component.activeColumnsList.find((c) => c.id === 'mp-001');
      expect(col).toBeDefined();
      expect(col?.propertyOrigin).toBe(PropertyOrigin.Merged);
      expect(col?.name).toBe('Combined Length');
    });

    it('should map dataType and activatedDate from MergePropertiesDetail', () => {
      const activatedDate = new Date('2024-06-15');
      const mp: MergePropertiesDetail = {
        id: 'mp-002',
        jobId: 'job-1',
        name: 'Merged Area',
        isActive: true,
        dataType: 'AreaMeasure',
        activatedDate,
        sources: [],
      };
      setupComponent([mp]);

      const col = component.activeColumnsList.find((c) => c.id === 'mp-002')!;
      expect(col.type).toBe(PropertyType.AreaMeasure);
      expect(col.activatedDate).toBe(activatedDate);
    });

    it('should add all merged properties when multiple are returned by the facade', () => {
      const mp1: MergePropertiesDetail = {
        id: 'mp-A',
        jobId: 'job-1',
        name: 'Merged A',
        isActive: true,
        dataType: 'LengthMeasure',
        activatedDate: new Date(),
        sources: [],
      };
      const mp2: MergePropertiesDetail = {
        id: 'mp-B',
        jobId: 'job-1',
        name: 'Merged B',
        isActive: true,
        dataType: 'Count',
        activatedDate: new Date(),
        sources: [],
      };
      setupComponent([mp1, mp2]);

      const mergedCols = component.activeColumnsList.filter((c) => c.propertyOrigin === PropertyOrigin.Merged);
      expect(mergedCols.length).toBe(2);
      expect(mergedCols.some((c) => c.id === 'mp-A')).toBe(true);
      expect(mergedCols.some((c) => c.id === 'mp-B')).toBe(true);
    });

    it('should not add any merged property columns when the facade returns an empty array', () => {
      setupComponent([]);

      expect(component.activeColumnsList.filter((c) => c.propertyOrigin === PropertyOrigin.Merged)).toHaveLength(0);
    });
  });

  describe('onMergePropertiesRequested', () => {
    let saveMergedPropertySuccessSubject: Subject<{ mergedProperty: MergePropertiesDetail }>;
    let saveMergedPropertyFailureSubject: Subject<any>;
    let checkMergePropertyConflictsSuccessSubject: Subject<{ hasConflict: boolean }>;
    let checkMergePropertyConflictsFailureSubject: Subject<any>;

    const setupComponent = () => {
      saveMergedPropertySuccessSubject = new Subject();
      saveMergedPropertyFailureSubject = new Subject();
      checkMergePropertyConflictsSuccessSubject = new Subject();
      checkMergePropertyConflictsFailureSubject = new Subject();

      Object.defineProperty(mergePropertiesFacade, 'mergedProperties', {
        value: signal([]),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'saveMergedPropertySuccess$', {
        value: saveMergedPropertySuccessSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'saveMergedPropertyFailure$', {
        value: saveMergedPropertyFailureSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsSuccess$', {
        value: checkMergePropertyConflictsSuccessSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsFailure$', {
        value: checkMergePropertyConflictsFailureSubject.asObservable(),
        writable: true,
        configurable: true,
      });

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('should call checkMergePropertyConflicts before saving', fakeAsync(() => {
      setupComponent();
      flush();
      component.selectedEstimateId = 'estimate-123';

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'model-1',
          setName: 'Set A',
        },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });

      expect(mergePropertiesFacade.checkMergePropertyConflicts).toHaveBeenCalledWith(
        expect.arrayContaining([expect.objectContaining({ propName: 'Length 1' })])
      );
      expect(mergePropertiesFacade.saveMergedProperty).not.toHaveBeenCalled();
    }));

    it('should call saveMergedProperty on the facade with correct payload when no conflict is found', fakeAsync(() => {
      setupComponent();
      flush();
      component.selectedEstimateId = 'estimate-123';

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'model-1',
          setName: 'Set A',
        },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      expect(mergePropertiesFacade.saveMergedProperty).toHaveBeenCalledWith(
        expect.objectContaining({
          jobId: 'estimate-123',
          name: 'Combined',
          isActive: true,
          dataType: 'LengthMeasure',
        })
      );
    }));

    it('should map Model3D properties to sources with modelId and propertySetName', fakeAsync(() => {
      setupComponent();
      flush();

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'model-1',
          setName: 'Set A',
        },
        {
          id: 'prop2',
          name: 'Length 2',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'model-2',
          setName: 'Set B',
        },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Merged', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      const call = (mergePropertiesFacade.saveMergedProperty as jest.Mock).mock.calls[0][0];
      expect(call.sources[0]).toEqual(
        expect.objectContaining({
          modelId: 'model-1',
          propertySetName: 'Set A',
          propName: 'Length 1',
          sourceType: MergePropertiesSourceType.Model3D,
          order: 0,
        })
      );
      expect(call.sources[1]).toEqual(
        expect.objectContaining({
          modelId: 'model-2',
          propertySetName: 'Set B',
          propName: 'Length 2',
          sourceType: MergePropertiesSourceType.Model3D,
          order: 1,
        })
      );
    }));

    it('should map Custom properties to sources with id', fakeAsync(() => {
      setupComponent();
      flush();

      const selectedProperties: PropertyInfo[] = [
        { id: 'cp-1', name: 'Custom Prop', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
        { id: 'cp-2', name: 'Custom Prop 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Merged Custom', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      const call = (mergePropertiesFacade.saveMergedProperty as jest.Mock).mock.calls[0][0];
      expect(call.sources[0]).toEqual(
        expect.objectContaining({
          id: 'cp-1',
          propName: 'Custom Prop',
          sourceType: MergePropertiesSourceType.CustomProperty,
          order: 0,
        })
      );
    }));

    it('should map default properties (no origin) to sources with propName as id', fakeAsync(() => {
      setupComponent();
      flush();

      const selectedProperties: PropertyInfo[] = [
        { id: 'count', name: 'Count', type: PropertyType.Count },
        { id: 'count2', name: 'Count 2', type: PropertyType.Count },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Merged Count', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      const call = (mergePropertiesFacade.saveMergedProperty as jest.Mock).mock.calls[0][0];
      expect(call.sources[0]).toEqual(
        expect.objectContaining({
          propName: 'count',
          sourceType: MergePropertiesSourceType.Default,
          order: 0,
        })
      );
    }));

    it('should show success toast and apply merged property to columns on save success', fakeAsync(() => {
      setupComponent();
      flush();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'model-1',
          setName: 'Set A',
        },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      const savedProperty: MergePropertiesDetail = {
        id: 'saved-mp-1',
        jobId: 'estimate-123',
        name: 'Combined',
        isActive: true,
        dataType: 'LengthMeasure',
        activatedDate: new Date(),
        sources: [],
      };

      saveMergedPropertySuccessSubject.next({ mergedProperty: savedProperty });
      tick();

      expect(toastService.success).toHaveBeenCalled();
      const mergedCol = component.activeColumnsList.find((c) => c.id === 'saved-mp-1');
      expect(mergedCol).toBeDefined();
      expect(mergedCol?.propertyOrigin).toBe(PropertyOrigin.Merged);
      expect(mergedCol?.name).toBe('Combined');
      expect(component['scrollToEndAfterColumnUpdate']).toBe(true);
    }));

    it('should hide source properties when merged property is saved successfully', fakeAsync(() => {
      setupComponent();
      flush();

      component.activeColumnsList = [
        { id: 'prop1', name: 'Length 1', type: PropertyType.LengthMeasure },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure },
      ];

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'm1',
          setName: 'S1',
        },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Merged', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      saveMergedPropertySuccessSubject.next({
        mergedProperty: {
          id: 'mp-new',
          jobId: 'j1',
          name: 'Merged',
          isActive: true,
          dataType: 'LengthMeasure',
          activatedDate: new Date(),
          sources: [],
        },
      });
      tick();

      expect(component.activeColumnsList.find((c) => c.id === 'prop1')?.isHidden).toBe(true);
      expect(component.activeColumnsList.find((c) => c.id === 'prop2')?.isHidden).toBe(true);
    }));

    it('should show error toast on save failure and reset conflict state', fakeAsync(() => {
      setupComponent();
      flush();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');

      const selectedProperties: PropertyInfo[] = [
        {
          id: 'prop1',
          name: 'Length 1',
          type: PropertyType.LengthMeasure,
          propertyOrigin: PropertyOrigin.Model3D,
          modelId: 'm1',
          setName: 'S1',
        },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Custom },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Failed Merge', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: false });
      tick();

      saveMergedPropertyFailureSubject.next({});
      tick();

      expect(toastService.error).toHaveBeenCalled();
      expect(component['scrollToEndAfterColumnUpdate']).toBe(false);
      expect(component.mergeConflictSourceProperties).toBeUndefined();
    }));

    it('should open the conflict dialog and not save when a conflict is found', fakeAsync(() => {
      setupComponent();
      flush();

      const selectedProperties: PropertyInfo[] = [
        { id: 'prop1', name: 'Length 1', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: true });
      tick();

      expect(component.mergeConflictSourceProperties).toEqual(selectedProperties);
      expect(mergePropertiesFacade.saveMergedProperty).not.toHaveBeenCalled();
    }));

    it('should show error toast and reset state when the conflict check fails', fakeAsync(() => {
      setupComponent();
      flush();
      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');

      const selectedProperties: PropertyInfo[] = [
        { id: 'prop1', name: 'Length 1', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsFailureSubject.next({});
      tick();

      expect(toastService.error).toHaveBeenCalled();
      expect(component.mergeConflictSourceProperties).toBeUndefined();
      expect(mergePropertiesFacade.saveMergedProperty).not.toHaveBeenCalled();
    }));
  });

  describe('onMergeConflictConfirmed', () => {
    let saveMergedPropertySuccessSubject: Subject<{ mergedProperty: MergePropertiesDetail }>;
    let saveMergedPropertyFailureSubject: Subject<any>;
    let checkMergePropertyConflictsSuccessSubject: Subject<{ hasConflict: boolean }>;

    const selectedProperties: PropertyInfo[] = [
      { id: 'prop1', name: 'Length 1', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
      { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
    ];

    const setupComponentWithConflict = () => {
      saveMergedPropertySuccessSubject = new Subject();
      saveMergedPropertyFailureSubject = new Subject();
      checkMergePropertyConflictsSuccessSubject = new Subject();

      Object.defineProperty(mergePropertiesFacade, 'mergedProperties', {
        value: signal([]),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'saveMergedPropertySuccess$', {
        value: saveMergedPropertySuccessSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'saveMergedPropertyFailure$', {
        value: saveMergedPropertyFailureSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsSuccess$', {
        value: checkMergePropertyConflictsSuccessSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsFailure$', {
        value: EMPTY,
        writable: true,
        configurable: true,
      });

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: true });
      tick();
    };

    it('should dispatch saveMergedProperty with sources ordered per the reordered list and close the dialog', fakeAsync(() => {
      setupComponentWithConflict();
      flush();

      const orderedProperties = [selectedProperties[1], selectedProperties[0]];

      component.onMergeConflictConfirmed(orderedProperties);

      const call = (mergePropertiesFacade.saveMergedProperty as jest.Mock).mock.calls[0][0];
      expect(call.name).toBe('Combined');
      expect(call.sources[0]).toEqual(expect.objectContaining({ propName: 'Length 2', order: 0 }));
      expect(call.sources[1]).toEqual(expect.objectContaining({ propName: 'Length 1', order: 1 }));
      expect(component.mergeConflictSourceProperties).toBeUndefined();
    }));

    it('should reset conflict state again if the confirmed merge subsequently fails to save', fakeAsync(() => {
      setupComponentWithConflict();
      flush();

      component.onMergeConflictConfirmed(selectedProperties);
      saveMergedPropertyFailureSubject.next({});
      tick();

      expect(component.mergeConflictSourceProperties).toBeUndefined();
    }));
  });

  describe('onMergeConflictCancelled', () => {
    it('should reset conflict state without saving', fakeAsync(() => {
      const checkMergePropertyConflictsSuccessSubject = new Subject<{ hasConflict: boolean }>();

      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsSuccess$', {
        value: checkMergePropertyConflictsSuccessSubject.asObservable(),
        writable: true,
        configurable: true,
      });
      Object.defineProperty(mergePropertiesFacade, 'checkMergePropertyConflictsFailure$', {
        value: EMPTY,
        writable: true,
        configurable: true,
      });

      estimatesApi.selectedEstimate$ = of({ id: 'estimate-123' } as any);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue({
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockReturnValue([]),
      } as unknown as DataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      flush();

      const selectedProperties: PropertyInfo[] = [
        { id: 'prop1', name: 'Length 1', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
        { id: 'prop2', name: 'Length 2', type: PropertyType.LengthMeasure, propertyOrigin: PropertyOrigin.Model3D },
      ];

      component.onMergePropertiesRequested({ mergedName: 'Combined', selectedProperties });
      checkMergePropertyConflictsSuccessSubject.next({ hasConflict: true });
      tick();

      component.onMergeConflictCancelled();

      expect(component.mergeConflictSourceProperties).toBeUndefined();
      expect(mergePropertiesFacade.saveMergedProperty).not.toHaveBeenCalled();
    }));
  });
});

function is3DProperty(id: string): boolean {
  return typeof id === 'string' && id.includes(',');
}
