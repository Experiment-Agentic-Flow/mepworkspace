import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import {
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffFacade,
  QuantityTakeoffService,
  ConnectFileItem,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { ActiveWorkflow } from './quantity-takeoff-item-grid.component';
import { signal, WritableSignal } from '@angular/core';
import { BehaviorSubject, EMPTY, of, Subject, take } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  OriginType,
  QuantityAnnotationType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import DataSource from 'devextreme/data/data_source';
import {
  MEPColumnOptions,
  MepGridApi,
  MEPGridComponent,
  MEPGridOptions,
  MEPTemplateDirective,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { clearSelectedAnnotation, CORE_CONNECT_FILE_ITEM_ATTRIBUTES } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { provideMockStore } from '@ngrx/store/testing';
import { AnnotationsApi, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

jest.mock('jquery', () => {
  return {
    __esModule: true,
    $: jest.fn(),
    default: jest.fn(),
  };
});

let fixture: ComponentFixture<TakeoffItemGridComponent>;
let component: TakeoffItemGridComponent;
let gridConfig: jest.Mocked<Partial<TakeoffItemGridConfig>>;
let translocoService: jest.Mocked<Partial<TranslocoService>>;
let quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>>;
let quantityTakeoffItemQuantitiesFacade: jest.Mocked<Partial<QuantityTakeoffItemQuantitiesFacade>>;
let stateService: jest.Mocked<Partial<StateService>>;
let quantityTakeoffFacade: jest.Mocked<Partial<QuantityTakeoffFacade>>;
let toastService: jest.Mocked<Partial<MepToastService>>;
let dialogService: jest.Mocked<Partial<MepDialogService>>;
let sessionStorage: jest.Mocked<Partial<SessionStorageService>>;
let mepGridViewsApiService: jest.Mocked<Partial<MepGridViewsApi>>;
let estimatesApi: jest.Mocked<Partial<EstimatesApi>>;
let modelsFacade: jest.Mocked<Partial<ModelsFacade>>;
let quantityTakeoffServiceMock: jest.Mocked<QuantityTakeoffService>;
let modelsApi: jest.Mocked<Partial<ModelsApi>>;
let sharedGraphicalTakeoffApi: jest.Mocked<SharedGraphicalTakeoffApi>;
let cancelRunSuccessSubject = new Subject<any>();
let annotationsApi: jest.Mocked<Partial<AnnotationsApi>>;
let canvasManager: jest.Mocked<Partial<CanvasManager>>;
let drawingsApi: DrawingsApi;

describe(TakeoffItemGridComponent.name, () => {
  beforeEach(async () => {
    gridConfig = {
      initializeConfigurations: jest.fn(),
      getDataSourceConfiguration: jest.fn(),
      validateGridEditEvent: jest.fn(),
      getPropertiesColumnConfiguration: jest.fn().mockImplementation((value) => value),
      getAllApplicableColumns: jest.fn().mockImplementation(() => []),
      getCustomCellDisplayValue: jest.fn(),
      getGridColumns: jest.fn(),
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
      } as MEPGridOptions,
    };
    translocoService = { translate: jest.fn() };
    quantityTakeoffManagerFacade = {
      selectedRowItem$: new Subject<QuantityTakeoffItem>(),
      isTakeoffItemDeleted$: new Subject<boolean>(),
      quantityTakeoffIdsForDeletion$: new Subject<string[]>(),
      isTakeoffManagerLoaded$: new Subject<boolean>(),
      isGridEdited$: new Subject<boolean>(),
      isPropertyChangesetRemoved$: new Subject<boolean>(),
      connectModelsDataProcessed$: new Subject<boolean>(),
      publishTakeoffDataResponse$: new Subject<{
        isSuccess: boolean;
      }>(),
      addTakeoffEntryResponse$: new Subject<{
        isSuccess: boolean;
      }>(),
      getPropertyCellDataToReset$: new Subject<{ fieldName: string; takeoffData: ConnectFileItem }>(),
      isElementResetting$: new Subject<boolean>(),
      setGridEdited: jest.fn(),
      elementResetCompleted: jest.fn(),
      resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: jest.fn(),
      resetIsTakeoffManagerLoaded: jest.fn(),
      rowSelected: jest.fn(),
      clearRowSelection: jest.fn(),
      setCurrentGridState: jest.fn(),
      deleteQuantityTakeoffItem: jest.fn(),
      isDrawingSelected$: new Subject<boolean>(),
      set3DView: jest.fn(),
      processModelUpdates: jest.fn(),
      publishTakeoffData: jest.fn(),
      setFieldsToProject: jest.fn(),
      addTakeoffEntry: jest.fn(),
      requestAddElement: jest.fn(), 
    };
    quantityTakeoffItemQuantitiesFacade = {
      quantityValueCleared$: new Subject<{ quantityName: string }>(),
      removeCommittedAnnotationGroup$: new Subject<{ annotationGroupId: string }>(),
      activeQuantityChanged$: new Subject<{ name: string; annotationType: QuantityAnnotationType }>(),
    };
    stateService = {
      isAnnotationGroupDeleted$: new Subject<boolean>(),
      isAnnotationGroupDeletionFailed$: new Subject<boolean>(),
      selectedView$: new Subject<View>(),
      isGridViewUpdated$: new Subject<boolean>(),
      deleteAnnotationGroupsByQuantityTakeoffIds: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      saveAnnotationGroups: jest.fn(),
    };
    quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn().mockReturnValue(of([])),
      getActiveProperties: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject<{ payload: QuantityTakeoffItem; type: string }>(),
    };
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
          connectFileId: '',
          name: '3D Model File Name',
          thumbnailPath: '',
          createdDate: '',
          status: '',
          groupingDefinition: [],
          selectedItemTypes: [],
          activeProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
          isModelConverted: false,
        },
      ]),
    };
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
    sessionStorage = {
      set: jest.fn(),
    };
    mepGridViewsApiService = {
      setDefaultView: jest.fn(),
      setSelectedView: jest.fn(),
      updateMepGridView: jest.fn(),
      getAllMepGridViews: jest.fn(),
      isApplicationSettingsGroupExists$: new Subject<boolean>(),
    };
    estimatesApi = { selectedEstimate$: new Subject<Estimate>() };

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: StateService, useFactory: () => stateService },
        { provide: QuantityTakeoffFacade, useFactory: () => quantityTakeoffFacade },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: MepDialogService, useValue: dialogService },
        { provide: SessionStorageService, useValue: sessionStorage },
        { provide: TranslocoService, useValue: translocoService },
        { provide: MepGridViewsApi, useValue: mepGridViewsApiService },
        { provide: MepToastService, useValue: toastService },
        { provide: TakeoffItemGridConfig, useValue: gridConfig },
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
        { provide: ModelsApi, useValue: modelsApi },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => quantityTakeoffItemQuantitiesFacade },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi },
        { provide: AnnotationsApi, useFactory: () => annotationsApi },
        { provide: CanvasManager, useFactory: () => canvasManager },
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        provideMockStore({ initialState: {} }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAnnotationGroupTypeFromQuantityAnnotationType', () => {
    it.each([
      ['count', AnnotationGroupType.manualCountTakeoff],
      ['length', AnnotationGroupType.lengthTakeoff],
      ['area', AnnotationGroupType.areaTakeoff],
      ['unknown', undefined],
    ])('should return %s for %s annotation type', (annotationType, expectedResult) => {
      const result = component['getAnnotationGroupTypeFromQuantityAnnotationType'](
        annotationType as QuantityAnnotationType
      );
      expect(result).toBe(expectedResult);
    });
  });

  describe('ngOnInit', () => {
    it('should set grid edited to false', () => {
      component.ngOnInit();

      expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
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

        // Manually set up the mepGrid instance as it's a @ViewChild
        component.mepGrid = {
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

        // Mock the image source getter
        jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');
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

      describe('models$', () => {
        it('should process models data and update column lists when they are empty', () => {
          // Arrange
          const mockModels = [
            { id: 'model1', connectFileId: '1001', name: 'Model 1' },
            { id: 'model2', connectFileId: '1002', name: 'Model 2' },
            { id: 'model3', connectFileId: '1001', name: 'Model 3' }, // Duplicate connectFileId
          ];
          const mockResponse = [
            {
              connectFileId: '1001',
              pSetDefinitions: [
                {
                  propertyName: 'Length',
                  pSetName: 'Dimensions',
                  propertyType: 'number',
                },
              ],
            },
            {
              connectFileId: '1002',
              pSetDefinitions: [
                {
                  propertyName: 'Material',
                  pSetName: 'Properties',
                  propertyType: 'string',
                },
              ],
            },
          ];

          // Expected property info for model properties
          const expectedModelPropertyInfo = [
            {
              id: 'Length,Dimensions',
              name: 'Length',
              setName: 'Dimensions',
              type: 'number',
              modelName: 'Model 1',
              modelId: 'model1',
            },
            {
              id: 'Material,Properties',
              name: 'Material',
              setName: 'Properties',
              type: 'string',
              modelName: 'Model 2',
              modelId: 'model2',
            },
            {
              id: 'Length,Dimensions',
              name: 'Length',
              setName: 'Dimensions',
              type: 'number',
              modelName: 'Model 3',
              modelId: 'model3',
            },
          ];

          // Expected default columns that should be added to active columns
          const expectedDefaultColumns = [
            { id: 'itemDescription', name: 'Item Description' },
            { id: 'itemType', name: 'Item Type' },
          ];

          // Mock the initial state of column lists
          component.activeColumnsList = [];
          component.inactiveColumnsList = [];

          // Mock the generateActiveInactiveColumns method to return both default columns and inactive model properties
          jest.spyOn(component as any, 'generateActiveInactiveColumns').mockReturnValue({
            activeColumns: expectedDefaultColumns, // Default columns should be here
            inactiveColumns: expectedModelPropertyInfo,
          });

          const modelsSubject = new Subject<any>();
          modelsFacade.models$ = modelsSubject.asObservable();
          quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of(mockResponse));

          // Set up spies
          const updateActiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
          const updateInactiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousInactiveColumnsList');

          // Initialize subscriptions and trigger the models$ observable
          component['initializeSubscriptions']();
          modelsSubject.next(mockModels);

          // Verify the correct flow of data and method calls
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(['1001', '1002']);
          expect(component['generateActiveInactiveColumns']).toHaveBeenCalledWith(mockModels, mockResponse);
          expect(component.activeColumnsList).toEqual(expectedDefaultColumns);
          expect(component.inactiveColumnsList).toEqual(expectedModelPropertyInfo);
          expect(updateActiveColumnsSpy).toHaveBeenCalledWith(expectedDefaultColumns);
          expect(updateInactiveColumnsSpy).toHaveBeenCalledWith(expectedModelPropertyInfo);
        });

        it('should not update column lists when they are already populated', () => {
          // Arrange
          const mockModels = [{ id: 'model1', connectFileId: '1001', name: 'Model 1' }];
          const mockResponse = [
            {
              connectFileId: '1001',
              pSetDefinitions: [
                {
                  propertyName: 'Length',
                  pSetName: 'Dimensions',
                  propertyType: 'number',
                },
              ],
            },
          ];

          // Mock existing column lists
          const existingActiveColumns = [{ id: 'existingActive', name: 'Existing Active' }];
          const existingInactiveColumns = [{ id: 'existingInactive', name: 'Existing Inactive' }];

          component.activeColumnsList = [...existingActiveColumns];
          component.inactiveColumnsList = [...existingInactiveColumns];

          const generateSpy = jest.spyOn(component as any, 'generateActiveInactiveColumns');
          const updateActiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
          const updateInactiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousInactiveColumnsList');

          const modelsSubject = new Subject<any>();
          modelsFacade.models$ = modelsSubject.asObservable();
          quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of(mockResponse));

          // Initialize subscriptions and trigger the models$ observable
          component['initializeSubscriptions']();
          modelsSubject.next(mockModels);

          // Verify that the generateActiveInactiveColumns method was not called
          // and the existing column lists were not modified
          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(['1001']);
          expect(generateSpy).not.toHaveBeenCalled();
          expect(updateActiveColumnsSpy).not.toHaveBeenCalled();
          expect(updateInactiveColumnsSpy).not.toHaveBeenCalled();
          expect(component.activeColumnsList).toEqual(existingActiveColumns);
          expect(component.inactiveColumnsList).toEqual(existingInactiveColumns);
        });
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
          const models = [{ id: 'model1' }, { id: 'model2' }];

          modelsSubject.next(models);

          expect(quantityTakeoffManagerFacade.processModelUpdates).toHaveBeenCalledWith(models);
        });

        it('should not call processModelUpdates if groupingDefinitionsChanged is false', () => {
          component.groupingDefinitionsChanged = false;
          const models = [{ id: 'model1' }, { id: 'model2' }];

          modelsSubject.next(models);

          expect(quantityTakeoffManagerFacade.processModelUpdates).not.toHaveBeenCalled();
        });
      });

      describe('convertModelPSetDefinitionsToPropertyInfos', () => {
        it('should convert the psetDefinitions to the PropertyInfo array', () => {
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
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
            },
            {
              id: 'XDim,IfcRectangleProfile_model1',
              name: 'XDim',
              setName: 'IfcRectangleProfile',
              type: 0,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ];
          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, {
            id: 'model1',
            connectFileId: 'file-1',
            name: 'Model 1',
          } as Model3D);

          expect(result).toEqual(expectedResult);
        });
        it('should return empty array if psetDefinitions is empty', () => {
          const psetDefinitions = [];

          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitions, null);

          expect(result).toEqual([]);
        });
        it('should return empty array if psetDefinitions is null or undefined', () => {
          const model = { id: 'model1', connectFileId: '1001', name: 'Model 1' } as Model3D;

          // Test with null
          let result = component.convertModelPSetDefinitionsToPropertyInfos(null, model);
          expect(result).toEqual([]);

          // Test with undefined
          result = component.convertModelPSetDefinitionsToPropertyInfos(undefined, model);
          expect(result).toEqual([]);
        });
        it('should handle connect file definitions with no pSetDefinitions', () => {
          const model = { id: 'model1', connectFileId: 'file-2', name: 'Model 1' } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              pSetDefinitions: [],
            },
            {
              connectFileId: 'file-2',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
              ],
            },
          ];

          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([
            {
              id: 'Material,IfcMaterial_model1',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ]);
        });
        it('should handle connect file definitions with undefined pSetDefinitions', () => {
          const model = { id: 'model1', connectFileId: 'file-1', name: 'Model 1' } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
              pSetDefinitions: undefined,
            },
            {
              connectFileId: 'file-2',
              pSetDefinitions: [
                {
                  pSetName: 'IfcMaterial',
                  propertyName: 'Material',
                  propertyType: PropertyType.StringValue,
                },
              ],
            },
          ];

          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([]);
        });

        it('should handle different property types (string and number)', () => {
          const model = { id: 'model1', connectFileId: 'file-1', name: 'Model 1' } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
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

          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([
            {
              id: 'Material,IfcMaterial_model1',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
            {
              id: 'Width,IfcDimensions_model1',
              name: 'Width',
              setName: 'IfcDimensions',
              type: PropertyType.IntValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ]);
        });
        it('should return empty array if psetDefinitionsForModel?.pSetDefinitions is empty', () => {
          const model = { id: 'model1', connectFileId: 'file-1', name: 'Model 1' } as Model3D;
          const psetDefinitionsResponse: ConnectFilePsetDefinition[] = [
            {
              connectFileId: 'file-1',
              pSetDefinitions: [],
            },
          ];

          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual([]);
        });
      });

      describe('convertModelPSetDefinitionsToPropertyInfosType', () => {
        it('should convert the psetDefinitions to the PropertyInfoType', () => {
          const model = { id: 'model1', connectFileId: 'file-1', name: 'Model 1' } as Model3D;
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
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
            },
            {
              id: 'XDim,IfcRectangleProfile_model1',
              name: 'XDim',
              setName: 'IfcRectangleProfile',
              type: 0,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ];
          const result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, model);

          expect(result).toEqual(expectedResult);
        });

        it('should return empty array if model is null or undefined', () => {
          const psetDefinitionsResponse = [
            {
              connectFileId: 'file-1',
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
          let result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, null);
          expect(result).toEqual([]);

          // Test with undefined
          result = component.convertModelPSetDefinitionsToPropertyInfos(psetDefinitionsResponse, undefined);
          expect(result).toEqual([]);
        });
      });

      describe('Default view', () => {
        const columnsAlwaysToShow = ['A', 'B', 'C'];
        const columnOptions = [...columnsAlwaysToShow].map(
          (x, i) =>
            ({
              dataField: x,
              name: x,
              dataType: 'string',
              width: 20 + i,
              fixed: true,
            }) as MEPColumnOptions
        );

        beforeEach(() => {
          component[`gridConfig`].quantityTakeoffItemDetailColumns = columnsAlwaysToShow;
          component[`gridConfig`].options.columns = columnOptions;
        });

        it('should set active to only the columns that are always intended to be shown', async () => {
          await component[`initializeGridWithEstimateData`]();

          const expectedDefaultView = {
            id: 'QUANTITY_TAKEOFF_DEFAULT_VIEW',
            isDefaultView: true,
            gridConfig: {
              columns: [
                ...columnOptions
                  .filter((x) => columnsAlwaysToShow.includes(x.name))
                  .map((x, i) => ({ ...x, visible: true, visibleIndex: i + 1 })),

                ...columnOptions
                  .filter((x) => !columnsAlwaysToShow.includes(x.name))
                  .map((x, i) => ({ ...x, visible: false })),
              ],
            },
          } as View;

          expect(component.defaultView).toEqual(expect.objectContaining(expectedDefaultView));
          expect(mepGridViewsApiService.setDefaultView).toHaveBeenCalledWith(
            expect.objectContaining(expectedDefaultView)
          );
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

          component.mepGrid = {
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
            component.isRowSelected = true;
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
            };

            component.gridOptions.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [row] } as any);

            // this is just to test that the method being assigned is the component method
            expect(spy).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.rowSelected).toHaveBeenCalledWith(row);
          });

          it('should select the row and update the selected row data on clicking non-editable cells and enable Delete icon', (done) => {
            const spy = jest.spyOn(component as any, `onSelectionChanged`);
            component.isRowSelected = false;
            let row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
            };

            component.gridOptions.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [row] } as any);

            expect(spy).toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.rowSelected).toHaveBeenCalledWith(row);

            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });
          });
        });

        it('should select the row item when the store is updated', (done) => {
          const row = { id: '1' } as QuantityTakeoffItem;

          quantityTakeoffManagerFacade.selectedRowItem$.pipe(take(1)).subscribe(() => {
            expect(component.selectedRow).toEqual(row);
            done();
          });

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);
        });

        describe('deleteTakeoffItem', () => {
          const selectedRow = { id: '123456' } as QuantityTakeoffItem;
          const deleteTakeoffItemDialogOptions = {
            isCloseDisabled: false,
            dialogHeight: 'auto',
            dialogMinHeight: '120px',
            dialogWidth: '316px',
            title: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffHeader',
            primaryButtonText: 'quantityTakeoffFeature.deleteTakeoff.delete',
            secondaryButtonText: 'quantityTakeoffFeature.cancel',
            useInnerHTML: true,
          };
          const dialogResult = {
            afterClosed$: new Subject<boolean>(),
          };

          beforeEach(() => {
            translocoService.translate.mockImplementation((param) => param);
            dialogService.customDialog.mockReturnValue(dialogResult);
            component.takeoffItems = {
              items: jest.fn(),
            } as unknown as DataSource;
            component.isOnlyRemainingElement = false;
          });

          it('should show dialog with the message for takeoff item if item is being deleted only when there is any selected row', () => {
            component.selectedRow = undefined;

            component.deleteTakeoffItem();

            expect(dialogService.customDialog).not.toHaveBeenCalled();
          });

          it('should show dialog with the message for takeoff item if item is being deleted', () => {
            selectedRow.parentId = null;
            component.selectedRow = selectedRow;

            component.deleteTakeoffItem();

            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffMessage',
            });
          });

          it('should show dialog with the message for takeoff element if element is being deleted', () => {
            selectedRow.parentId = 'parent';
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false;

            component.deleteTakeoffItem();

            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteTakeoffElementMessage',
            });
          });

          it('should show dialog with the correct message for deleting the last element of a parent', () => {
            selectedRow.parentId = 'parent';
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = true;

            component.takeoffItems.items = jest.fn().mockReturnValue([{ id: '123456', parentId: 'parent' }]);

            component.deleteTakeoffItem();

            expect(dialogService.customDialog).toHaveBeenCalledWith({
              ...deleteTakeoffItemDialogOptions,
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteOnlyRemainingElementMessage',
            });
          });

          it('should delete the item if confirmation is provided from the dialog', (done) => {
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false; // Ensure this is set correctly
            const removeSpy = jest.fn();
            const loadingSpy = jest.fn();
            component.mepGrid = {
              dxGrid: {
                instance: {
                  instance: jest.fn().mockReturnValue({
                    beginCustomLoading: loadingSpy,
                    endCustomLoading: jest.fn(),
                  }),
                  getDataSource: jest.fn().mockReturnValue({
                    reload: jest.fn(),
                    store: jest.fn().mockReturnValue({
                      remove: removeSpy,
                    }),
                  }),
                },
              },
            } as any;
            component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(loadingSpy).toHaveBeenCalled(); // Assert loading is started
              expect(removeSpy).toHaveBeenCalledWith(selectedRow.id); // Assert only the id is passed
              done();
            });

            dialogResult.afterClosed$.next(true);
          });

          it('should handle errors in the catch block and call reset and endCustomLoading', () => {
            // Arrange
            const error = new Error('Delete failed');
            const beginCustomLoadingSpy = jest.spyOn(component, 'beginCustomLoading');
            const endCustomLoadingSpy = jest.spyOn(component, 'endCustomLoading');
            const resetSpy = jest.spyOn(
              component['quantityTakeoffManagerFacade'],
              'resetQuantityTakeoffIdsAndIsTakeoffItemDeleted'
            );
            const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

            // Mock grid and store to throw error
            const store = {
              remove: jest.fn(() => {
                throw error;
              }),
            };
            const dataSource = { store: () => store };
            component.mepGrid = {
              dxGrid: {
                instance: {
                  instance: jest.fn().mockReturnValue({
                    beginCustomLoading: jest.fn(),
                    endCustomLoading: jest.fn(),
                  }),
                  getDataSource: () => dataSource,
                },
              },
            } as any;

            // Act
            component.deleteRowFromGrid('some-id');

            // Assert
            expect(beginCustomLoadingSpy).toHaveBeenCalled();
            expect(store.remove).toHaveBeenCalledWith('some-id');
            expect(consoleLogSpy).toHaveBeenCalledWith('Failed to Delete Item', error);
            expect(resetSpy).toHaveBeenCalled();
            expect(endCustomLoadingSpy).toHaveBeenCalled();

            // Cleanup
            consoleLogSpy.mockRestore();
          });

          it('should not delete the item if confirmation is provided from the dialog but the grid is not initialised yet', (done) => {
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false; // Ensure this is set correctly
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
            component.mepGrid = {
              dxGrid: undefined as any,
            } as any;
            component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(consoleSpy).toHaveBeenCalled(); // Assert warning is logged
              done();
            });

            dialogResult.afterClosed$.next(true);
          });

          it('should NOT delete the item if delete is canceled on confirmation prompt', (done) => {
            component.selectedRow = selectedRow;
            component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).not.toHaveBeenCalled();
              done();
            });

            dialogResult.afterClosed$.next(false);
          });

          it('should be triggered from toolbar item click', () => {
            const deleteMethodSpy = jest.spyOn(component, 'deleteTakeoffItem');
            selectedRow.parentId = null;
            component.selectedRow = selectedRow;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');

            item.itemClicked({});

            expect(deleteMethodSpy).toHaveBeenCalled();
          });
        });
        describe('deleteButton', () => {
          it('should be disabled if no rows are selected', (done) => {
            component[`selectedRows`].next([]);

            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeTrue();
              done();
            });
          });

          it('should enable if grid row selected', (done) => {
            component[`selectedRows`].next([{ id: '1' } as QuantityTakeoffItem]);

            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
            item.disableItem$.pipe(take(1)).subscribe((x) => {
              expect(x).toBeFalse();
              done();
            });
          });
        });

        it('should delete annotation group when deleted takeoff item has annotation', () => {
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['item1', 'item2']);

          expect(component.hasQuantityTakeoffIds).toBeTrue();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['item1', 'item2']);
        });

        it('should reload grid and show success toast when deleted takeoff item has no annotation (empty array)', fakeAsync(() => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);

          // Mock the reload method to return a resolved promise
          const reloadPromise = Promise.resolve();
          component.takeoffItems = {
            reload: jest.fn().mockReturnValue(reloadPromise),
            items: jest.fn().mockReturnValue([]),
          } as any;
          component.mepGrid = {
            dxGrid: {
              instance: {
                instance: jest.fn().mockReturnValue({
                  beginCustomLoading: jest.fn(),
                  endCustomLoading: jest.fn(),
                }),
              },
            },
          } as any;
          // Trigger the events in the correct order
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);

          // Wait for the promise to resolve
          tick();

          // Verify expectations
          expect(component.hasQuantityTakeoffIds).toBeFalsy();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          expect(component.takeoffItems.reload).toHaveBeenCalled();
          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        }));

        it('should reload grid and show success toast when deleted takeoff item has no annotation (undefined)', fakeAsync(() => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);

          // Mock the reload method to return a resolved promise
          const reloadPromise = Promise.resolve();
          component.takeoffItems = {
            reload: jest.fn().mockReturnValue(reloadPromise),
            items: jest.fn().mockReturnValue([]),
          } as any;
          component.mepGrid = {
            dxGrid: {
              instance: {
                instance: jest.fn().mockReturnValue({
                  beginCustomLoading: jest.fn(),
                  endCustomLoading: jest.fn(),
                }),
              },
            },
          } as any;
          // Trigger the events - quantityTakeoffIds is undefined (3D model deletion or manual without annotations)
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(undefined);

          // Wait for the promise to resolve
          tick();

          // Verify expectations
          expect(component.hasQuantityTakeoffIds).toBeFalsy();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          expect(component.takeoffItems.reload).toHaveBeenCalled();
          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        }));

        it('should show success toast when item deleted successfully and should reset selected row data and disable delete icon', (done) => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
          expect(component.selectedRow).toBeUndefined();
          expect(component['selectedRows'].getValue()).toEqual([]);
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'deleteItemButton');
          item.disableItem$.pipe(take(1)).subscribe((x) => {
            expect(x).toBeTrue();
            done();
          });
        });

        it('should show success toast when annotation group deleted successfully', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        });

        describe('manual items delete', () => {
          let endCustomLoadingSpy: jest.Mock;

          beforeEach(() => {
            endCustomLoadingSpy = jest.fn();
            component.mepGrid = {
              dxGrid: {
                instance: {
                  instance: jest.fn().mockReturnValue({
                    beginCustomLoading: jest.fn(),
                    endCustomLoading: endCustomLoadingSpy,
                  }),
                },
              },
            } as any;
          });

          it('should show error toast when manual takeoff item deletion fails', fakeAsync(() => {
            const errorMessage = 'Delete failed';
            translocoService.translate.mockReturnValueOnce(errorMessage);

            // Trigger the deletion failure event
            (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(false);

            // Wait for async operations
            tick();

            // Verify expectations
            expect(toastService.error).toHaveBeenCalledWith(errorMessage);
            expect(translocoService.translate).toHaveBeenCalledWith(
              'quantityTakeoffFeature.deleteTakeoff.deleteFailed'
            );
            expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
            expect(endCustomLoadingSpy).toHaveBeenCalled();
          }));

          it('should not show error toast when manual takeoff item deletion success', fakeAsync(() => {
            const errorMessage = 'Delete failed';
            translocoService.translate.mockReturnValue(errorMessage);

            // Clear any previous calls
            jest.clearAllMocks();

            // Trigger with true - should NOT trigger the failure subscription
            (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);

            // Wait for async operations
            tick();

            // Verify the failure subscription was NOT triggered
            expect(toastService.error).not.toHaveBeenCalled();
            expect(endCustomLoadingSpy).not.toHaveBeenCalled();
            expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).not.toHaveBeenCalled();
          }));
        });

        it('should show error toast when annotation group deletion has failed', () => {
          const errorMessage = 'error';
          translocoService.translate.mockReturnValueOnce(errorMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeletionFailed$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.error).toHaveBeenCalledWith(errorMessage);
        });

        it('should assign selected view from state service and set current grid state', () => {
          const view: View = {
            id: 'view-id',
            name: 'view-name',
            gridConfig: {
              columns: [
                {
                  visibleIndex: 1,
                  dataField: 'itemDescription',
                  name: 'itemDescription',
                  dataType: 'string',
                  visible: true,
                  fixed: true,
                },
              ],
            },
          };
          let spy = jest.spyOn(component.viewInactiveColumnInfo, 'emit');

          (stateService.selectedView$ as Subject<View>).next(view);

          expect(component.selectedView).toBe(view);
          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(view.gridConfig);
          expect(spy).toHaveBeenCalledWith({ hiddenColumnInfo: undefined });
          expect(sessionStorage.set).toHaveBeenCalledWith(USER_SELECTED_VIEW, 'view-name');
        });

        it('should show toastbar on update success based on the flag from state service', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.selectedView = { isDefaultView: false } as View;

          (stateService.isGridViewUpdated$ as Subject<boolean>).next(true);

          expect(toastService.success).toHaveBeenCalledWith(successMessage);
          expect(stateService.setIsGridUpdated).toHaveBeenCalledWith(false);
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

        it('should get Application Settings Group if exists', () => {
          (mepGridViewsApiService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(true);

          expect(mepGridViewsApiService.getAllMepGridViews).toHaveBeenCalled();
        });

        it('should set default view as selected view if there are NO application settings available', () => {
          (mepGridViewsApiService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(false);

          expect(mepGridViewsApiService.setSelectedView).toHaveBeenCalledWith(component.defaultView);
        });

        it('should set isGridEdited flag accordingly on facade flag change', () => {
          (quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(true);
          expect(component.isGridEdited).toBeTruthy();

          (quantityTakeoffManagerFacade.isGridEdited$ as Subject<boolean>).next(false);
          expect(component.isGridEdited).toBeFalsy();
        });

        it('should set the current grid state on custom view save', () => {
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({});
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
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({});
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

        it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined on state storing customSave', () => {
          (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce({ visibleWidth: 300 });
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
          const expectedGridState = {
            ...gridState,
            columns: gridState.columns.map((x) => ({ ...x, visibleWidth: 300 })),
          };

          component.gridOptions.stateStoring.customSave(gridState);

          expect(quantityTakeoffManagerFacade.setCurrentGridState).toHaveBeenCalledWith(expectedGridState);
          expect(component.currentGridStateInfo).toEqual(expectedGridState);
        });

        describe('onOptionChanged', () => {
          describe('on Editing Grid ', () => {
            beforeEach(() => {
              component.isGridLoaded = true;
              component.isGridEdited = false;
            });

            it('should not show edited tag on unwanted mouse and edit events', () => {
              component.gridOptions.onOptionChanged({ fullName: 'hoveredElement' } as any);
              expect(component.isGridEdited).toBeFalse();

              component.gridOptions.onOptionChanged({ fullName: 'paging.pageIndex' } as any);
              expect(component.isGridEdited).toBeFalsy();
            });

            it('should show edited tag on column width change', async () => {
              (gridConfig.validateGridEditEvent as jest.Mock).mockReturnValueOnce(true);
              const optionChangedArgs = <any>{
                fullName: 'columns[0].width',
                value: 100,
                previousValue: 10,
              };

              component.gridOptions.onOptionChanged(optionChangedArgs);

              expect(component.isGridEdited).toBeTruthy();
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
          component.isGridEdited = true;
          component.currentGridStateInfo = { columns: [] };
          component.selectedView = { id: 'view-id', name: 'view-name', gridConfig: { columns: [] } };
          component.inactiveColumnsList = [{ id: 'origin', name: 'Origin' } as any];

          component.saveCurrentGridState();

          expect(mepGridViewsApiService.updateMepGridView).toHaveBeenCalledWith(component.selectedView.id, 'Value', {
            gridConfig: { columns: [] },
            inactiveColumnsInfo: ['origin'],
          });
          expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(false);
        });

        describe('manage properties', () => {
          it('should have manage properties on toolbar items', () => {
            expect(component.gridOptions.toolbarOptions.items.find((x) => x.id === 'manageProperties')).toBeDefined();
          });

          it('should set up manage properties changes when takeoff manager is loaded', () => {
            // Setup spies
            const emitSpy = jest.spyOn(component.viewInactiveColumnInfo, 'emit');
            const handleChangesSpy = jest.spyOn(component as any, 'handleManagePropertiesChanges');

            // Setup test data
            component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];
            component.inactiveColumnsList = [{ id: 'someProperty,someSet', name: 'Some Property' }];
            component.areManagePropertyChangesPending = true;

            // Trigger the takeoff manager loaded event
            (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

            // Verify behavior
            expect(handleChangesSpy).toHaveBeenCalled();
            expect(emitSpy).toHaveBeenCalledWith({ inactiveColumnInfo: ['someProperty,someSet'] });
            expect(component.areManagePropertyChangesPending).toBeFalse();
            expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(true);
          });

          it('should handle property column configurations correctly', () => {
            // Setup active columns with a mix of visible and hidden columns
            component.activeColumnsList = [
              {
                id: 'Length,Dimensions',
                name: 'Length',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                isHidden: false,
              },
              {
                id: 'Width,Dimensions',
                name: 'Width',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                isHidden: true,
              },
              {
                id: 'Height,Dimensions',
                name: 'Height',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                isHidden: false,
              },
            ];

            component.visibleActiveColumnIds = component.activeColumnsList
              .filter((col) => !col.isHidden)
              .map((col) => col.id);

            // Mock current visible columns in the grid
            jest
              .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['Length,Dimensions', 'Width,Dimensions']);

            // Setup spies for internal methods
            const handleColumnVisibilitySpy = jest.spyOn(component as any, 'handleColumnVisibilityAndOrder');
            const handlePropertiesColumnConfigSpy = jest.spyOn(
              component as any,
              'handlePropertiesColumnConfigurations'
            );

            // Call the method under test
            component['handleManagePropertiesChanges']();

            // Verify only visible columns (not hidden) are passed to methods
            expect(handleColumnVisibilitySpy).toHaveBeenCalledWith(['Length,Dimensions', 'Height,Dimensions']);
            expect(handlePropertiesColumnConfigSpy).toHaveBeenCalledWith(
              ['Length,Dimensions', 'Width,Dimensions'],
              ['Length,Dimensions', 'Height,Dimensions']
            );

            expect(component.areManagePropertyChangesPending).toBe(false);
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

        describe('onCellPrepared', () => {
          it('should show loader if the item row is expanded', fakeAsync(() => {
            const beingLoadingSpy = jest.fn();
            const event = {
              rowType: 'data',
              row: { isExpanded: true, key: '1', data: { id: '1' } },
            } as CellPreparedEvent;
            (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              beginCustomLoading: beingLoadingSpy,
            } as any);

            component.gridOptions.onCellPrepared(event);
            tick(2000);

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
            expect(component.loaderEnabled).toBeTruthy();
            expect(component.ExpandedRowKeys).toEqual(['1']);
          }));

          it('should make cell read only when cell has annotation linked', () => {
            const event = {
              rowType: 'data',
              column: { name: 'count' },
              data: { count: { annotationId: '1234', quantityTakeoffId: '1', hasAnnotation: true } },
              cellElement: {
                classList: {
                  add: jest.fn(),
                },
              },
            } as any;

            component.gridOptions.onCellPrepared(event);
            expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
          });

          it('should make cell read only when cell has pending annotations', () => {
            const event = {
              rowType: 'data',
              column: { name: 'count' },
              data: { count: { annotationId: '1234', quantityTakeoffId: '1', pendingAnnotation: true } },
              cellElement: {
                classList: {
                  add: jest.fn(),
                },
              },
            } as any;

            component.gridOptions.onCellPrepared(event);
            expect(event.cellElement.classList.add).toHaveBeenCalledWith('read-only-cell');
          });
        });

        describe('onInitNewRow ', () => {
          it('should set default values on initialising Add Takeoff New Row', fakeAsync(() => {
            const event = {
              data: {},
            } as any;

            component.gridOptions.onInitNewRow(event);
            expect(event.data.itemType).toBe('other');
            expect(event.data.origin).toBe('Manual');
          }));
        });

        describe('onElementGridUpdating', () => {
          it('should reload the dataSource', () => {
            const mockEvent = 'id';
            const beingLoadingSpy = jest.fn();
            (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              beginCustomLoading: beingLoadingSpy,
            } as any);
            component.onElementGridUpdating(mockEvent);

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
          });
        });

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const mockEvent = 'id';
            const endCustomLoadingSpy = jest.fn();
            (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              endCustomLoading: endCustomLoadingSpy,
            } as any);
            component.onElementUpdated(mockEvent);

            expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalledTimes(1);
            expect(endCustomLoadingSpy).toHaveBeenCalledTimes(1);
          });
        });

        it('On selecting Takeoff Item Row, the selected row must be emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(component.selectedTakeoffRow, 'emit');
          const row = {
            id: '1',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
            parentId: null,
          } as QuantityTakeoffItem;

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(row);
        });

        it('if a takeoff Element is selected, its parent must be fetched and emitted', () => {
          const selectedTakeoffRowSpy = jest.spyOn(component.selectedTakeoffRow, 'emit');
          const parentRow = {
            id: 'parentId',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
          } as QuantityTakeoffItem;
          const row = {
            id: '1',
            itemDescription: 'Test 1',
            itemType: 'window',
            count: { value: 1, annotationId: '1234', quantityTakeoffId: '1' },
            parentId: 'parentId',
          } as QuantityTakeoffItem;

          // Create a mock DataSource with items function
          component.takeoffItems = {
            items: () => [parentRow],
          } as unknown as DataSource;

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(parentRow);
        });

        describe('addTakeoffElementButton', () => {
          it('should be disabled if no rows are selected', () => {
            component.isRowSelected = true;
            let buttonIsDisabled = false;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton');
            item.disableItem$.pipe(take(1)).subscribe((disabled) => (buttonIsDisabled = disabled));

            component.gridOptions.onSelectionChanged(<any>{ currentDeselectedRowKeys: [], selectedRowsData: [] });

            expect(buttonIsDisabled).toBeTruthy();
          });
        });

        describe('deSelecting the rows', () => {
          it('should not clear the Takeoff Item selection if the user has clicked Takeoff Item itself', () => {
            const row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
              parentId: null,
            };

            (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(0);
          });

          it('should clear the Takeoff Item selection if the user has clicked Takeoff Element', () => {
            const row = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
              parentId: '2',
            };

            (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(component.mepGrid.dxGrid.instance.deselectAll).toHaveBeenCalledTimes(1);
          });

          it('should reset the selected row and its observable, when deselcting a selected row in element grid', () => {
            component.selectedRow = {
              id: '1',
              itemDescription: 'item',
              itemType: QuantityTakeoffItemType.other,
              origin: OriginType.manual,
              estimateId: '1',
              parentId: '2',
            };
            component.elementRowSelected = true;
            const row = null;
            const selectedRowsSpy = jest.spyOn(component[`selectedRows`], 'next');

            (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

            expect(component.mepGrid.dxGrid.instance.deselectAll).not.toHaveBeenCalled();
            expect(component.selectedRow).toBeNull();
            expect(selectedRowsSpy).toHaveBeenCalledWith([]);
          });
        });

        describe('validGridStateUpdate', () => {
          it('should return false if isRowSelected is true', () => {
            component.isRowSelected = true;

            expect(component.validGridStateUpdate()).toBeFalsy();
            expect(component.isRowSelected).toBeFalsy();
          });

          it('should return false if elementRowSelected is true', () => {
            component.elementRowSelected = true;

            expect(component.validGridStateUpdate()).toBeFalsy();
            expect(component.elementRowSelected).toBeFalsy();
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

        // pure coverage test
        describe('onContentReady ', () => {
          it('should make a call to updatedCurrentGridStateInfo', fakeAsync(() => {
            const updatedCurrentGridStateInfoSpy = jest.spyOn(component as any, 'updatedCurrentGridStateInfo');
            const addNoDataTextSpy = jest.spyOn(component as any, 'addNoDataText').mockImplementation(() => {});
            component.ExpandedRowKeys = ['123'];
            component[`isColumnFilterActive`] = true;
            const mockScrollable = {
              scrollLeft: jest.fn(() => 100),
              on: (eventName: string, callback: () => void) => {},
            };
            const mockEvent = {
              component: {
                getScrollable: () => mockScrollable,
              },
            };

            component.gridOptions.onContentReady(mockEvent as any);
            tick();

            expect(updatedCurrentGridStateInfoSpy).toHaveBeenCalled();
            expect(addNoDataTextSpy).toHaveBeenCalled();
          }));
        });

        describe('downloadTakeoffItems', () => {
          it('should download the takeoff data', fakeAsync(() => {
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
                component: component.mepGrid.dxGrid.instance,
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

        it('should begin loader on the property reset click', () => {
          const beginLoadingSpy = jest.fn();
          (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            beginCustomLoading: beginLoadingSpy,
          } as any);
          (
            quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<{
              fieldName: string;
              takeoffData: ConnectFileItem;
            }>
          ).next({
            fieldName: 'count',
            takeoffData: { id: 'item1', count: { value: '1' } } as ConnectFileItem,
          });

          expect(beginLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeTruthy();
        });

        it('should end loader and reload the grid when the property is resetted', fakeAsync(() => {
          const endLoadingSpy = jest.fn();
          component.mepGrid = {
            dxGrid: {
              instance: {
                refresh: jest.fn(),
                instance: jest.fn().mockReturnValue({
                  endCustomLoading: endLoadingSpy,
                } as any),
              },
            },
          } as any;
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          // With combineLatest, we need both observables to emit
          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);
          // Emit false for isElementResetting$ to simulate a regular item reset
          (quantityTakeoffManagerFacade.isElementResetting$ as Subject<boolean>).next(false);

          tick(100);
          expect(endLoadingSpy).toHaveBeenCalled();
          expect(dataSource.reload).toHaveBeenCalledTimes(1);
          expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        }));

        it('should reload grid when property changeset is removed and element is not currently resetting', fakeAsync(() => {
          const endLoadingSpy = jest.fn();
          component.mepGrid = {
            dxGrid: {
              instance: {
                refresh: jest.fn(),
                instance: jest.fn().mockReturnValue({
                  endCustomLoading: endLoadingSpy,
                } as any),
              },
            },
          } as any;
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.isElementResetting$ as Subject<boolean>).next(false);

          tick(100);
          expect(endLoadingSpy).toHaveBeenCalled();
          expect(dataSource.reload).toHaveBeenCalledTimes(1);
          expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        }));

        it('should not reload the dataSource when property changeset is not removed', fakeAsync(() => {
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(false);
          (quantityTakeoffManagerFacade.isElementResetting$ as Subject<boolean>).next(false);
          tick(100);

          expect(dataSource.reload).not.toHaveBeenCalled();
        }));

        it('should not reload the dataSource when element is still resetting', fakeAsync(() => {
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.isElementResetting$ as Subject<boolean>).next(true);
          tick(100);

          expect(dataSource.reload).not.toHaveBeenCalled();
        }));

        it('should wait for both observables to emit before handling reset', fakeAsync(() => {
          const endLoadingSpy = jest.fn();
          component.mepGrid = {
            dxGrid: {
              instance: {
                refresh: jest.fn(),
                instance: jest.fn().mockReturnValue({
                  endCustomLoading: endLoadingSpy,
                } as any),
              },
            },
          } as any;
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          // Emit only the first observable
          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

          tick(100);

          // Nothing should happen yet
          expect(endLoadingSpy).not.toHaveBeenCalled();
          expect(dataSource.reload).not.toHaveBeenCalled();

          // Now emit the second observable
          (quantityTakeoffManagerFacade.isElementResetting$ as Subject<boolean>).next(false);

          tick(100);

          // Now the action should be performed
          expect(endLoadingSpy).toHaveBeenCalled();
          expect(dataSource.reload).toHaveBeenCalledTimes(1);
          expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        }));

        it('should end custom loading when takeoff manager is loaded', () => {
          const endLoadingSpy = jest.fn();
          (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
            endCustomLoading: endLoadingSpy,
          } as any);
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = true;

          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

          expect(endLoadingSpy).toHaveBeenCalled();
          expect(component.loaderEnabled).toBeFalse();
        });

        describe('ngOnDestroy', () => {
          it('should call clearRowSelection and trigger unsubscribe', () => {
            // Arrange
            component.selectedRow = { id: '1' } as QuantityTakeoffItem;

            // Act
            fixture.destroy();

            // Assert
            expect(quantityTakeoffManagerFacade.clearRowSelection).toHaveBeenCalled();
            expect(component.selectedRow).toBeUndefined();
          });

          it('should not call clearRowSelection when no row is selected', () => {
            // Arrange
            component.selectedRow = undefined;

            // Act
            fixture.destroy();

            // Assert
            expect(quantityTakeoffManagerFacade.clearRowSelection).not.toHaveBeenCalled();
          });
        });

        describe('updatedCurrentGridStateInfo', () => {
          it('should not set the visibleWidth if the visibleWidth coming from the grid component is undefined', () => {
            component.isRowSelected = false;
            component.elementRowSelected = false;
            (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(undefined);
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
            component.currentGridStateInfo = gridState;

            component[`updatedCurrentGridStateInfo`]();

            expect(component.currentGridStateInfo).toEqual(gridState);
          });
          it('should set the visibleWidth if the visibleWidth coming from the grid component is NOT undefined', () => {
            component.isRowSelected = false;
            component.elementRowSelected = false;
            (component.mepGrid.dxGrid.instance.columnOption as jest.Mock).mockReturnValueOnce(300);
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
            component.currentGridStateInfo = gridState;
            const expectedGridState = {
              ...gridState,
              columns: gridState.columns.map((x) => ({ ...x, visibleWidth: 300 })),
            };

            component[`updatedCurrentGridStateInfo`]();

            expect(component.currentGridStateInfo).toEqual(expectedGridState);
          });
        });

        describe('onColumnConfigurationApplied', () => {
          it('should update active columns and 3D model properties when applying property changes', () => {
            // Setup test data
            const updatedActiveColumns = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              {
                id: 'Length,Dimensions',
                name: 'Length',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                modelId: 'model1',
              },
            ] as PropertyInfo[];

            // Setup spies
            const activeColumnsChangeSpy = jest.spyOn(component['activeColumnsListChange$'], 'next');
            const convertSpy = jest
              .spyOn(component as any, 'convertActivated3DPropertiesToActivePropertiesInfo')
              .mockReturnValue([
                {
                  jobModelId: 'model1',
                  activeProperties: [
                    { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                  ],
                },
              ]);
            const createRequestsSpy = jest.spyOn(component as any, 'createModelUpdateRequests').mockReturnValue([
              {
                id: 'model1',
                fieldName: 'activeProperties',
                updatedValue: [
                  { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                ],
              },
            ]);
            const updateModelsSpy = jest.spyOn(modelsApi, 'updateModels');

            // Mock necessary conditions
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);

            // Call method under test
            component.onColumnConfigurationApplied(updatedActiveColumns);

            // Verify behavior
            expect(component.activeColumnsList).toEqual(updatedActiveColumns);
            expect(convertSpy).toHaveBeenCalledWith(updatedActiveColumns.filter((col) => is3DProperty(col.id)));
            expect(createRequestsSpy).toHaveBeenCalled();
            expect(updateModelsSpy).toHaveBeenCalled();
            expect(component.areManagePropertyChangesPending).toBeTrue();
            expect(activeColumnsChangeSpy).toHaveBeenCalledWith(updatedActiveColumns);
          });

          it('should not update 3D model properties when no 3D properties are present', () => {
            // Setup test data
            const updatedActiveColumns = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
            ] as PropertyInfo[];

            // Setup spies
            const convertSpy = jest.spyOn(component as any, 'convertActivated3DPropertiesToActivePropertiesInfo');
            const updateModelsSpy = jest.spyOn(modelsApi, 'updateModels');

            // Mock necessary conditions
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);

            // Call method under test
            component.onColumnConfigurationApplied(updatedActiveColumns);

            // Verify behavior - should not call model update methods
            expect(component.activeColumnsList).toEqual(updatedActiveColumns);
            expect(convertSpy).not.toHaveBeenCalled();
            expect(updateModelsSpy).not.toHaveBeenCalled();
            expect(component.areManagePropertyChangesPending).toBeTrue();
          });

          it('should not set pending changes flag when column configuration is unchanged', () => {
            // Setup test data
            const updatedActiveColumns = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
            ] as PropertyInfo[];

            // Mock current visible grid columns to match active columns
            jest
              .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['itemDescription', 'itemType']);

            // Mock necessary conditions
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(false);

            // Setup spies
            const updatePreviousListSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
            const activeColumnsListChangeSpy = jest.spyOn(component['activeColumnsListChange$'], 'next');

            // Call method under test
            component.onColumnConfigurationApplied(updatedActiveColumns);

            // Verify behavior - should not update column lists or set pending flag
            expect(component.activeColumnsList).toEqual(updatedActiveColumns);
            expect(updatePreviousListSpy).not.toHaveBeenCalled();
            expect(activeColumnsListChangeSpy).not.toHaveBeenCalled();
            expect(component.areManagePropertyChangesPending).toBeUndefined();
          });

          it('should update both previousActiveColumnsList and previousInactiveColumnsList when manage property changes are valid', () => {
            // Setup active columns to apply
            const activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure },
            ] as PropertyInfo[];

            // Setup inactive columns
            const inactiveColumnsList = [
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Height,Dimensions', name: 'Height', setName: 'Dimensions', type: PropertyType.LengthMeasure },
            ] as PropertyInfo[];

            // Initial state
            component.inactiveColumnsList = inactiveColumnsList;
            component.previousActiveColumnsList = [];
            component.previousInactiveColumnsList = [];
            component.selectedEstimateId = 'test-estimate-id';

            // Mock behavior of isManagePropertyChangesValid
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);

            // Spy on the update methods
            const updatePreviousActiveColumnsListSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
            const updatePreviousInactiveColumnsListSpy = jest.spyOn(
              component as any,
              'updatePreviousInactiveColumnsList'
            );
            const activeColumnsListChangeSpy = jest.spyOn(component['activeColumnsListChange$'], 'next');

            // Call the method
            component.onColumnConfigurationApplied(activeColumnsList);

            // Verify both previous lists were updated
            expect(updatePreviousActiveColumnsListSpy).toHaveBeenCalledWith(activeColumnsList);
            expect(updatePreviousInactiveColumnsListSpy).toHaveBeenCalledWith(inactiveColumnsList);

            // Verify the component state was updated correctly
            expect(component.areManagePropertyChangesPending).toBe(true);
            expect(activeColumnsListChangeSpy).toHaveBeenCalledWith(activeColumnsList);

            // Verify the properties were properly deep-copied
            expect(component.previousActiveColumnsList).toEqual(activeColumnsList);
            expect(component.previousActiveColumnsList).not.toBe(activeColumnsList);

            expect(component.previousInactiveColumnsList).toEqual(inactiveColumnsList);
            expect(component.previousInactiveColumnsList).not.toBe(inactiveColumnsList);
          });

          it('should set areManagePropertyChangesPending to true when there is a change in the column order', () => {
            // Mock getCurrentApplicableVisibleGridColumnNames to simulate current grid columns
            jest
              .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['itemDescription', 'itemType', 'Length,Dimensions', 'Width,Dimensions']);

            // Spy on isManagePropertyChangesValid to ensure it returns true
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);

            // Setup spies for methods called in the implementation
            const activeColumnsChangeSpy = jest.spyOn(component['activeColumnsListChange$'], 'next');
            const convertSpy = jest
              .spyOn(component as any, 'convertActivated3DPropertiesToActivePropertiesInfo')
              .mockReturnValue([
                {
                  jobModelId: 'model1',
                  activeProperties: [
                    { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                    { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                  ],
                },
              ]);
            const createRequestsSpy = jest.spyOn(component as any, 'createModelUpdateRequests').mockReturnValue([
              {
                id: 'model1',
                fieldName: 'activeProperties',
                updatedValue: [
                  { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                  { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
                ],
              },
            ]);
            const updateModelsSpy = jest.spyOn(modelsApi, 'updateModels');
            const updatePreviousActiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
            const updatePreviousInactiveColumnsSpy = jest.spyOn(component as any, 'updatePreviousInactiveColumnsList');

            // Create active column list with different order than current grid columns
            const updatedActiveColumns = [
              { id: 'itemType', name: 'Item Type', isHidden: false },
              { id: 'itemDescription', name: 'Item Description', isHidden: false },
              {
                id: 'Width,Dimensions',
                name: 'Width',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                isHidden: false,
                modelId: 'model1',
              },
              {
                id: 'Length,Dimensions',
                name: 'Length',
                setName: 'Dimensions',
                type: PropertyType.LengthMeasure,
                isHidden: false,
                modelId: 'model1',
              },
            ] as PropertyInfo[];

            // Set initial state for inactiveColumnsList (needed for updatePreviousInactiveColumns call)
            component.inactiveColumnsList = [{ id: 'Height,Dimensions', name: 'Height' }] as PropertyInfo[];

            // Call the method
            component.onColumnConfigurationApplied(updatedActiveColumns);

            // Verify 3D properties handling
            expect(convertSpy).toHaveBeenCalledWith([updatedActiveColumns[2], updatedActiveColumns[3]]);
            expect((component as any).gridConfig.updateActivePropertiesInModelsList).toHaveBeenCalled();
            expect(createRequestsSpy).toHaveBeenCalled();
            expect(updateModelsSpy).toHaveBeenCalled();

            // Verify column state updates
            expect(component.activeColumnsList).toEqual(updatedActiveColumns);
            expect(updatePreviousActiveColumnsSpy).toHaveBeenCalledWith(updatedActiveColumns);
            expect(updatePreviousInactiveColumnsSpy).toHaveBeenCalledWith(component.inactiveColumnsList);
            expect(component.areManagePropertyChangesPending).toBeTrue();
            expect(activeColumnsChangeSpy).toHaveBeenCalledWith(updatedActiveColumns);
          });
        });

        describe('handleColumnVisibilityAndOrder', () => {
          it('should set visibility and order for columns based on activeColumnsList', () => {
            // Setup an activeColumnsList with a mix of columns
            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions' },
            ] as PropertyInfo[];

            const visibleListColumn = ['itemDescription', 'itemType']; // Only these should be visible
            const columnOptionSpy = component.mepGrid.dxGrid.instance.columnOption as jest.Mock;

            // Mock getVisibleColumns to return existing columns
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValue([
              { name: 'itemDescription', groupIndex: undefined },
              { name: 'itemType', groupIndex: undefined },
              { name: 'Length,Dimensions', groupIndex: undefined },
            ]);

            component[`handleColumnVisibilityAndOrder`](visibleListColumn);

            // Verify each column from activeColumnsList has visibility set correctly
            expect(columnOptionSpy).toHaveBeenCalledWith('itemDescription', 'visible', true);
            expect(columnOptionSpy).toHaveBeenCalledWith('itemType', 'visible', true);
            expect(columnOptionSpy).toHaveBeenCalledWith('Length,Dimensions', 'visible', false);

            // Verify visibleIndex is set correctly for visible columns
            expect(columnOptionSpy).toHaveBeenCalledWith('itemDescription', 'visibleIndex', 1);
            expect(columnOptionSpy).toHaveBeenCalledWith('itemType', 'visibleIndex', 2);
          });

          it('should handle columns with groupIndex correctly', () => {
            // Setup an activeColumnsList
            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
            ] as PropertyInfo[];

            const visibleListColumn = ['itemDescription', 'itemType'];
            const columnOptionSpy = component.mepGrid.dxGrid.instance.columnOption as jest.Mock;

            // Mock getVisibleColumns to return columns with some having groupIndex
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValue([
              { name: 'itemDescription', groupIndex: undefined },
              { name: 'itemType', groupIndex: 0 }, // This has a groupIndex so it should be skipped
              { name: 'rowSelector', groupIndex: undefined },
            ]);

            component['handleColumnVisibilityAndOrder'](visibleListColumn);

            // Only non-grouped columns should have visibleIndex set
            expect(columnOptionSpy).toHaveBeenCalledWith('itemDescription', 'visibleIndex', 1);
            // itemType has groupIndex so it shouldn't have visibleIndex set
            expect(columnOptionSpy).not.toHaveBeenCalledWith('itemType', 'visibleIndex', 2);
          });
        });

        describe('handleItemDelete', () => {
          it('should set deleteItem to the provided event value', () => {
            const eventValue = true;

            component.updateIsOnlyRemainingElement(eventValue);

            expect(component.isOnlyRemainingElement).toBe(eventValue);
          });

          it('should set deleteItem to false when event value is false', () => {
            const eventValue = false;

            component.updateIsOnlyRemainingElement(eventValue);

            expect(component.isOnlyRemainingElement).toBe(eventValue);
          });
        });

        it('should reload takeoff items when quantityTakeoffCommitted$ emits', fakeAsync(() => {
          // Setup
          const dataSource = {
            reload: jest.fn().mockReturnValue(Promise.resolve()),
          } as any;
          component.takeoffItems = dataSource;

          // Trigger the emission
          (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
            payload: { id: '123' } as QuantityTakeoffItem,
            type: 'committed',
          });
          tick();

          // Verify the reload was called
          expect(dataSource.reload).toHaveBeenCalledTimes(1);
        }));

        describe('itemClicked in id toggle3DViewButton', () => {
          it('should call viewToggleButtonClicked when itemClicked is called', () => {
            const viewToggleButtonClickedSpy = jest.spyOn(component, 'viewToggleButtonClicked');
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'toggle3DViewButton');

            item.itemClicked({});

            expect(viewToggleButtonClickedSpy).toHaveBeenCalledTimes(1);
          });
        });

        it('should return correct image path based on show3DView value', () => {
          // Remove any existing spies on getViewToggleButtonImage
          jest.spyOn(component, 'getViewToggleButtonImage').mockRestore();

          component.show3DView = true;
          expect(component.getViewToggleButtonImage()).toBe('assets/images/SegmentedSwitch_3D.svg');

          component.show3DView = false;
          expect(component.getViewToggleButtonImage()).toBe('assets/images/SegmentedSwitch_2D.svg');
        });

        describe('viewToggleButtonClicked', () => {
          it('should toggle show3DView value when viewToggleButtonClicked is called', () => {
            component.show3DView = true;

            component.viewToggleButtonClicked();

            expect(component.show3DView).toBe(false);
          });

          it('should dispatch set3DView action and update toolbar button image when viewToggleButtonClicked is called', () => {
            const setImageSpy = jest.spyOn(component, 'setUpdtatedImageinToolbar');

            component.show3DView = true;

            component.viewToggleButtonClicked();

            // Assert action dispatched
            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(false);
            expect(setImageSpy).toHaveBeenCalledTimes(1);

            setImageSpy.mockClear();
            quantityTakeoffManagerFacade.set3DView.mockClear();

            component.show3DView = false;
            component.viewToggleButtonClicked();

            // Assert action dispatched
            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(true);
          });
        });

        describe('isDrawingSelected$', () => {
          it('should update toolbar button image with correct image source', () => {
            // Remove any existing spies on getViewToggleButtonImage
            jest.spyOn(component, 'getViewToggleButtonImage').mockRestore();

            component.show3DView = true;

            component.setUpdtatedImageinToolbar();

            const toggleButton = component.gridOptions.toolbarOptions.items.find(
              (item) => item.id === 'toggle3DViewButton'
            );

            expect(toggleButton.imageSrc).toBe('assets/images/SegmentedSwitch_3D.svg');
          });

          it('should initialize set3DView based on isDrawingSelected$ from facade', () => {
            // Setup the spy
            const setImageSpy = jest.spyOn(component, 'setUpdtatedImageinToolbar');
            (quantityTakeoffManagerFacade.isDrawingSelected$ as Subject<boolean>).next(true);

            // Call the method
            component.setViewToggleButtonImage();

            // Since isDrawingSelected$ returns false, show3DView should be true
            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(false);
            expect(component.show3DView).toBe(false);
            expect(setImageSpy).toHaveBeenCalledTimes(1);

            setImageSpy.mockClear();
            quantityTakeoffManagerFacade.set3DView.mockClear();
            (quantityTakeoffManagerFacade.isDrawingSelected$ as Subject<boolean>).next(false);

            component.setViewToggleButtonImage();

            expect(quantityTakeoffManagerFacade.set3DView).toHaveBeenCalledWith(true);
            expect(component.show3DView).toBe(true);
            expect(setImageSpy).toHaveBeenCalledTimes(1);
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
      component.hasQuantityTakeoffIds = true;
      component.isGridLoaded = false;

      // Mock the grid configuration
      component.mepGrid = {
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
      (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

      // Verify the grid initialization happened
      expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'fixed', true);
      expect(component.mepGrid.dxGrid._setOption).toHaveBeenCalledWith('filterRow.visible', true);
      expect(component.hasQuantityTakeoffIds).toBeFalsy();
      expect(quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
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
      component.mepGrid = { dxGrid: null } as any;
      component.mepGrid.dxGrid = {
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
      component.mepGrid = { dxGrid: null } as any;
      component.mepGrid.dxGrid = {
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
      const models: Model3D[] = [
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
      ];

      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
          pSetDefinitions: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        },
        {
          connectFileId: 'model2',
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
      });

      expect(result.activeColumns).toContainEqual({
        id: 'ProductName,Product',
        name: 'ProductName',
        setName: 'Product',
        type: PropertyType.StringValue,
        modelId: 'model1',
        isHidden: true,
      });

      expect(result.activeColumns).toContainEqual({
        id: 'Material,Properties',
        name: 'Material',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true,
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
        type: PropertyType.Number,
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
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
      ];

      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
          pSetDefinitions: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue },
          ],
        },
        {
          connectFileId: 'model2',
          pSetDefinitions: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
            { propertyName: 'Color', pSetName: 'Properties', propertyType: PropertyType.StringValue },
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
      });

      expect(result.activeColumns[1]).toEqual({
        id: 'ProductName,Product',
        name: 'ProductName',
        setName: 'Product',
        type: PropertyType.StringValue,
        modelId: 'model1',
        isHidden: true, // Include isHidden property in expected result
      });

      // Check model2 active properties
      expect(result.activeColumns[2]).toEqual({
        id: 'Material,Properties',
        name: 'Material',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true, // Include isHidden property in expected result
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
      });
      expect(result.inactiveColumns).toContainEqual({
        id: 'Color,Properties',
        name: 'Color',
        setName: 'Properties',
        type: PropertyType.StringValue,
        modelId: 'model2',
        isHidden: true, // Include isHidden property in expected result
      });
    });

    it('should handle models without active properties', () => {
      // Arrange
      const models: Model3D[] = [
        {
          id: 'model1',
          activeProperties: undefined,
        } as Model3D,
      ];

      const psetDefinitions: ConnectFilePsetDefinition[] = [
        {
          connectFileId: 'model1',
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
      component.mepGrid = {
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

  describe('convertActivated3DPropertiesToActivePropertiesInfo', () => {
    it('should convert activated 3D properties to active properties info', () => {
      const active3DProperties = [
        {
          id: 'Length,Dimensions',
          name: 'Length',
          setName: 'Dimensions',
          type: PropertyType.LengthMeasure,
          modelId: 'modelA',
        },
        {
          id: 'Width,Dimensions',
          name: 'Width',
          setName: 'Dimensions',
          type: PropertyType.LengthMeasure,
          modelId: 'modelA',
        },
        {
          id: 'Material,Properties',
          name: 'Material',
          setName: 'Properties',
          type: PropertyType.StringValue,
          modelId: 'modelB',
        },
      ] as PropertyInfo[];

      const expectedActivePropertiesInfo = [
        {
          jobModelId: 'modelA',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
          ],
        },
        {
          jobModelId: 'modelB',
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue },
          ],
        },
      ];

      // Act
      const result = component['convertActivated3DPropertiesToActivePropertiesInfo'](active3DProperties);

      // Assert
      expect(result).toEqual(expectedActivePropertiesInfo);
    });
  });

  describe('isManagePropertyChangesValid', () => {
    it('should correctly determine if column configuration changes are valid', () => {
      // Mock dependencies
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description', isHidden: false },
        { id: 'itemType', name: 'Item Type', isHidden: false },
        { id: 'Length,Dimensions', name: 'Length', isHidden: false },
        { id: 'Width,Dimensions', name: 'Width', isHidden: true },
      ] as PropertyInfo[];

      // Set up mock grid component
      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue([
              { name: 'itemDescription', groupIndex: undefined },
              { name: 'itemType', groupIndex: undefined },
              { name: 'Length,Dimensions', groupIndex: undefined },
            ]),
          },
        },
      } as any;

      // Mock getCurrentApplicableVisibleGridColumnNames to match the visible active column IDs
      jest
        .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
        .mockReturnValue(['itemDescription', 'itemType', 'Length,Dimensions']);

      // Set the visibleActiveColumnIds property instead of mocking getVisibleColumnIds
      component['visibleActiveColumnIds'] = ['itemDescription', 'itemType', 'Length,Dimensions'];

      // Test case 1: When current grid columns and visible active columns match exactly (same order)
      // Method should return false (no changes detected)
      expect(component['isManagePropertyChangesValid']()).toBeFalsy();

      // Test case 2: When column order differs
      jest
        .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
        .mockReturnValueOnce(['itemDescription', 'Length,Dimensions', 'itemType']);
      expect(component['isManagePropertyChangesValid']()).toBeTruthy();

      // Test case 3: When columns differ (different number of columns)
      jest
        .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
        .mockReturnValueOnce(['itemDescription', 'itemType']);
      expect(component['isManagePropertyChangesValid']()).toBeTruthy();

      // Test case 4: When columns differ (same count, different items)
      jest
        .spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
        .mockReturnValueOnce(['itemDescription', 'itemType', 'Width,Dimensions']);
      expect(component['isManagePropertyChangesValid']()).toBeTruthy();
    });
  });

  describe('createPropertyInfoFromDefinition', () => {
    it('should create PropertyInfo from definition', () => {
      const definition = {
        propertyName: 'Length',
        pSetName: 'Dimensions',
        propertyType: PropertyType.LengthMeasure,
      };

      const result = component['createPropertyInfoFromDefinition'](definition);

      expect(result).toEqual({
        id: 'Length,Dimensions',
        name: 'Length',
        setName: 'Dimensions',
        type: PropertyType.LengthMeasure,
        modelName: undefined,
        modelId: undefined,
      });
    });
  });

  describe('getCurrentApplicableVisibleGridColumns', () => {
    it('should return visible columns from the grid', () => {
      // Setup gridConfig with rowSelector and detailExpand values
      component['gridConfig'].rowSelector = 'rowSelector';
      component['gridConfig'].detailExpand = 'detailExpand';

      // Mock the grid instance and its getVisibleColumns method
      const mockVisibleColumns = [
        { name: 'itemDescription', type: 'data' },
        { name: 'itemType', type: 'data' },
        { name: 'Length,Dimensions', type: 'data' },
        { name: 'rowSelector', type: 'selection' }, // This should be excluded
        { name: 'someColumn', type: 'detailExpand' }, // This should be excluded
      ];

      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue(mockVisibleColumns),
          },
        },
      } as any;

      const result = (component as any).getCurrentApplicableVisibleGridColumns().map((col) => col.name);

      expect(result).toEqual(['itemDescription', 'itemType', 'Length,Dimensions']);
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

  describe('createTakeoffItemResponse$ subscription', () => {
    let createTakeoffItemResponseSubject: BehaviorSubject<{ isSuccess: boolean }>;
    let endCustomLoadingSpy = jest.fn();

    beforeEach(() => {
      createTakeoffItemResponseSubject = new BehaviorSubject<{ isSuccess: boolean }>(null);
      quantityTakeoffManagerFacade.addTakeoffEntryResponse$ = createTakeoffItemResponseSubject.asObservable();

      component.mepGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              endCustomLoading: endCustomLoadingSpy,
            }),
            cancelEditData: jest.fn(),
          },
        },
      } as any;

      component.takeoffItems = {
        reload: jest.fn().mockReturnValue(Promise.resolve()),
        items: jest.fn().mockReturnValue([]),
      } as any;

  component[`isTakeoffItemsAvailable`].next(false);
  // Initialize subscriptions to test the createTakeoffItemResponse$ behavior
  component['initializeSubscriptions']();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      
    });

    it('should handle successful takeoff item creation', fakeAsync(() => {
      // Arrange
      const successResponse = { isSuccess: true };
      const reloadSpy = jest.spyOn(component.takeoffItems, 'reload');
      translocoService.translate.mockReturnValue('Success Message');

      // Act
      createTakeoffItemResponseSubject.next(successResponse);
      tick(); // Process all pending asynchronous activities

      // Assert
      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.None);
      expect(reloadSpy).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('Success Message');
      expect(endCustomLoadingSpy).toHaveBeenCalled();
    }));

    it('should handle failed takeoff item creation', fakeAsync(() => {
      // Arrange
      const failureResponse = { isSuccess: false };
      translocoService.translate.mockReturnValue('Error Message');

      // Act
      createTakeoffItemResponseSubject.next(failureResponse);
      tick(); // Process all pending asynchronous activities

      // Assert
      expect(toastService.error).toHaveBeenCalledWith('Error Message');
      expect(endCustomLoadingSpy).toHaveBeenCalled();
    }));

    it('should not call reload if response is undefined', fakeAsync(() => {
      // Arrange
      const reloadSpy = jest.spyOn(component.takeoffItems, 'reload');

      // Act
      createTakeoffItemResponseSubject.next(undefined);
      tick();

      // Assert
      expect(reloadSpy).not.toHaveBeenCalled();
    }));
  });

  describe('setUpToolbarOptions toolbar visibility', () => {
    beforeEach(() => {
      // Initialize required properties for toolbar setup
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [],
        },
      } as MEPGridOptions;
      component['setUpToolbarOptions']();
    });

    it('should toggle toolbar item visibility based on isAddNewTakeoffItemRowVisibleSubject state', fakeAsync(() => {
      // Setup toolbar options

      // Find buttons that will be affected by visibility toggle
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      const cancelAddTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      // Track visibility state for each button
      let addTakeoffButtonHidden = false;
      let cancelAddTakeoffButtonHidden = true;

      // Subscribe to the hideItem$ observables
      const addButtonSubscription = addTakeoffButton!.hideItem$!.subscribe((hidden) => {
        addTakeoffButtonHidden = hidden;
      });

      const cancelButtonSubscription = cancelAddTakeoffButton!.hideItem$!.subscribe((hidden) => {
        cancelAddTakeoffButtonHidden = hidden;
      });

      // Change visibility state to true
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      tick();

      // Now state is flipped: addTakeoffButton should be hidden
      // and cancelAddTakeoffButton should be visible
      expect(addTakeoffButtonHidden).toBe(true);
      expect(cancelAddTakeoffButtonHidden).toBe(false);

      // Change visibility state back to false
  component['activeWorkflowSubject'].next(ActiveWorkflow.None);
      tick();

      // State should be back to initial
      expect(addTakeoffButtonHidden).toBe(false);
      expect(cancelAddTakeoffButtonHidden).toBe(true);

      // Clean up subscriptions
      addButtonSubscription.unsubscribe();
      cancelButtonSubscription.unsubscribe();
    }));

    it('should apply the same visibility pattern to all related toolbar items', fakeAsync(() => {
      // Find all buttons with visibility controlled by isAddNewTakeoffItemRowVisible$
      const buttonsVisibleWhenNotAdding = [
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'publishTakeoffDataButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffElementButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'deleteItemButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'downloadTakeoffDataButton'),
      ];

      const buttonsVisibleWhenAdding = [
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'cancelAddTakeoffButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'commitAddTakeoffButton'),
      ];

      // Track visibility for all buttons
      const hiddenState = {
        notAddingButtons: new Array(buttonsVisibleWhenNotAdding.length).fill(false),
        addingButtons: new Array(buttonsVisibleWhenAdding.length).fill(true),
      };

      // Subscribe to all hideItem$ observables
      const subscriptions = [
        ...buttonsVisibleWhenNotAdding.map((button, index) =>
          button!.hideItem$!.subscribe((hidden) => {
            hiddenState.notAddingButtons[index] = hidden;
          })
        ),
        ...buttonsVisibleWhenAdding.map((button, index) =>
          button!.hideItem$!.subscribe((hidden) => {
            hiddenState.addingButtons[index] = hidden;
          })
        ),
      ];

      // Initial state: isAddNewTakeoffItemRowVisibleSubject is false
      tick();

      // Verify initial state: buttons for non-adding mode should be visible, buttons for adding mode should be hidden
      expect(hiddenState.notAddingButtons.every((hidden) => hidden === false)).toBe(true);
      expect(hiddenState.addingButtons.every((hidden) => hidden === true)).toBe(true);

      // Change state to true (adding mode)
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      tick();

      // Verify all visibilities flipped
      expect(hiddenState.notAddingButtons.every((hidden) => hidden === true)).toBe(true);
      expect(hiddenState.addingButtons.every((hidden) => hidden === false)).toBe(true);

      // Clean up all subscriptions
      subscriptions.forEach((sub) => sub.unsubscribe());
    }));
  });

  describe('onGridApiReady', () => {
    let mepGridApi: MepGridApi;
    let isNewRowActive: WritableSignal<boolean>;
    beforeEach(() => {
      fixture.detectChanges();
      isNewRowActive = signal(false);
      mepGridApi = {
        isNewRowActive: isNewRowActive,
      } as any as MepGridApi;
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn(),
          } as any,
        },
      } as MEPGridComponent;
    });

    it('should change editing mode to cell when new row becomes inactive', () => {
      // Arrange
      isNewRowActive.set(true);
      component.onGridApiReady(mepGridApi);

      // Act
      // Simulate new row becoming inactive
      isNewRowActive.set(false);
      fixture.detectChanges();

      // Assert
      expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalledWith('editing.mode', 'cell');
    });

    it('should not change editing mode when new row remains active', () => {
      // Arrange
      component.onGridApiReady(mepGridApi);

      // Act
      isNewRowActive.set(true);
      fixture.detectChanges();

      // Assert
      expect(component.mepGrid.dxGrid.instance.option).not.toHaveBeenCalled();
    });
  });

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

    it('should cancel editing when quantity cell has existing annotation', () => {
      const event = {
        column: {
          dataType: 'number',
          name: 'count',
        },
        data: {
          count: {
            value: 5,
            hasAnnotation: true,
            quantityTakeoffId: 'annotation-1',
          },
        },
        cancel: false,
      };

      component.gridOptions.onEditingStart(event as any);

      expect(event.cancel).toBe(true);
    });

    it('should cancel editing when quantity cell has pending annotation', () => {
      const event = {
        column: {
          dataType: 'number',
          name: 'length',
        },
        data: {
          length: {
            value: 10,
            pendingAnnotation: true,
            quantityTakeoffId: 'pending-annotation-1',
          },
        },
        cancel: false,
      };

      component.gridOptions.onEditingStart(event as any);

      expect(event.cancel).toBe(true);
    });

    it('should allow editing when quantity cell has no annotation', () => {
      const event = {
        column: {
          dataType: 'number',
          name: 'count',
        },
        data: {
          count: {
            value: 3,
            hasAnnotation: false,
            pendingAnnotation: false,
          },
        },
        cancel: false,
      };

      component.gridOptions.onEditingStart(event as any);

      expect(event.cancel).toBe(false);
    });

    it('should allow editing when quantity cell data is null', () => {
      const event = {
        column: {
          dataType: 'number',
          name: 'count',
        },
        data: {
          count: null,
        },
        cancel: false,
      };

      component.gridOptions.onEditingStart(event as any);

      expect(event.cancel).toBe(false);
    });
  });

  describe('onEditorPreparing', () => {
    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
            getScrollable: jest.fn(),
            repaint: jest.fn(),
            addRow: jest.fn(),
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

    it('should not modify editor options when parentType is not dataRow', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const event = {
        parentType: 'filterRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: {},
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      expect(event.editorOptions.onValueChanged).toBe(defaultValueChangedSpy);
    });

    it('should not modify editor options when row has an id', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const event = {
        parentType: 'dataRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: { id: 'existing-row-id' },
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      expect(event.editorOptions.onValueChanged).toBe(defaultValueChangedSpy);
    });

    it('should wrap default onValueChanged handler for new rows (without id)', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const event = {
        parentType: 'dataRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: {},
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      // Verify the handler was replaced
      expect(event.editorOptions.onValueChanged).not.toBe(defaultValueChangedSpy);

      // Simulate value change
      const valueChangeArgs = { value: 'Test Item' };
      event.editorOptions.onValueChanged(valueChangeArgs);

      // Verify default handler was called
      expect(defaultValueChangedSpy).toHaveBeenCalledWith(valueChangeArgs);
    });

    it('should enable commit button when itemDescription has valid value', (done) => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const rowData = { itemDescription: '', itemType: 'other' };
      const event = {
        parentType: 'dataRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: rowData,
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      // Update row data with valid item description
      rowData.itemDescription = 'Valid Item Description';

      // Simulate value change
      const valueChangeArgs = { value: 'Valid Item Description' };
      event.editorOptions.onValueChanged(valueChangeArgs);

      // Verify the validation result via the observable
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.disableItem$.pipe(take(1)).subscribe((disabled) => {
        expect(disabled).toBe(false);
        done();
      });
    });

    it('should disable commit button when itemDescription is empty', (done) => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const rowData = { itemDescription: '', itemType: 'other' };
      const event = {
        parentType: 'dataRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: rowData,
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      // Simulate value change with empty description
      const valueChangeArgs = { value: '' };
      event.editorOptions.onValueChanged(valueChangeArgs);

      // Verify the validation result via the observable
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.disableItem$.pipe(take(1)).subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should disable commit button when itemDescription is only whitespace', (done) => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      const defaultValueChangedSpy = jest.fn();
      const rowData = { itemDescription: '   ', itemType: 'other' };
      const event = {
        parentType: 'dataRow',
        editorOptions: {
          onValueChanged: defaultValueChangedSpy,
        },
        row: {
          data: rowData,
        },
      } as any;

      component.gridOptions.onEditorPreparing(event);

      // Simulate value change with whitespace
      const valueChangeArgs = { value: '   ' };
      event.editorOptions.onValueChanged(valueChangeArgs);

      // Verify the validation result via the observable
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.disableItem$.pipe(take(1)).subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
  });

  describe('onRowPrepared', () => {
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

    it('should add row-disabled class when new row is active and row has id', () => {
      component.onGridApiReady({ isNewRowActive: signal(true) } as any);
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
      component.onGridApiReady({ isNewRowActive: signal(false) } as any);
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
      component.mepGrid = {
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

      expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalled();
    }));

    it('should scroll to top when addTakeoffButton is clicked', () => {
      const addButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton');
      component.mepGrid = {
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

      expect(component.mepGrid.dxGrid.instance.getScrollable().scrollTo).toHaveBeenCalledWith({ top: 0, left: 0 });
    });

    it('should change editing mode to batch when addTakeoffButton is clicked', () => {
      const addButton = component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton');
      component.mepGrid = {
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

      expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalledWith('editing.mode', 'batch');
    });
  });

  describe('onAddTakeoffItemCommit', () => {
    const estimate = { id: 'estimate-123' } as Estimate;
    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: {
                        itemDescription: 'Test Item',
                        itemType: 'other',
                        origin: OriginType.manual,
                        count: {
                          value: 10,
                          hasAnnotation: true,
                          annotationId: 'annotation-123',
                          quantityTakeoffId: 'takeoff-123',
                          drawingId: 'drawing-123',
                        },
                      },
                    },
                  ],
                };
              }
              return undefined;
            }),
            cancelEditData: jest.fn(),
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: jest.fn(),
              endCustomLoading: jest.fn(),
            }),
            repaintRows: jest.fn(),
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
      fixture.detectChanges();
    });

    it('should build takeoff item with elements when commit button is clicked', () => {
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      expect(addTakeoffCall).toHaveLength(2);
      expect(addTakeoffCall[0]).toHaveProperty('id');
      expect(addTakeoffCall[0]).toHaveProperty('estimateId', estimate.id);
      expect(addTakeoffCall[1]).toHaveProperty('parentId', addTakeoffCall[0].id);
    });

    it('should build takeoff item without annotation info when commit button is clicked', () => {
      mockDxGridInstance();
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      expect(addTakeoffCall[0]).toHaveProperty('count', { value: 10 });
    });

    it('should build takeoff element with annotation info when commit button is clicked', () => {
      mockDxGridInstance();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      expect(addTakeoffCall[1]).toHaveProperty('count', {
        value: 10,
        hasAnnotation: true,
        quantityTakeoffId: 'takeoff-123',
        drawingId: 'drawing-123',
        annotationId: 'annotation-123',
      });
    });

    it('should create parent item and child element when commit button is clicked', () => {
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      const parentItem = addTakeoffCall[0];
      const childElement = addTakeoffCall[1];

      expect(parentItem.itemDescription).toBe('Test Item');
      expect(childElement.itemDescription).toBe('Test Item (1)');
      expect(childElement.parentId).toBe(parentItem.id);
    });

    it('should call cancelRun when commit button is clicked', () => {
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });

    it('should begin custom loading when commit button is clicked', () => {
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      const beginLoadingSpy = jest.spyOn(component.mepGrid.dxGrid.instance.instance(), 'beginCustomLoading');

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(beginLoadingSpy).toHaveBeenCalled();
    });

    it('should not save annotation groups if array is empty', () => {
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      mockDxGridInstance();
      component.annotationGroups = [];

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.persistGroups).not.toHaveBeenCalled();
    });

    it('should save annotation groups when commit button is clicked', () => {
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
        { id: 'annotation-2', estimateLineItemId: 'takeoff-2', annotations: [] } as AnnotationGroup<any>,
        { id: 'annotation-3', estimateLineItemId: 'takeoff-3', annotations: [] } as AnnotationGroup<any>,
      ];
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith([
        'annotation-1',
        'annotation-2',
        'annotation-3',
      ]);
      expect(annotationsApi.persistGroups).toHaveBeenCalledWith({
        groupsToSave: component.annotationGroups,
        groupIdsToDelete: [],
      });
    });

    it('should handle failure when no inserted row data exists', () => {
      mockDxGridInstance();
      component.mepGrid.dxGrid.instance.option = jest.fn().mockReturnValue({ changes: [] });
      const endLoadingSpy = jest.spyOn(component.mepGrid.dxGrid.instance.instance(), 'endCustomLoading');

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith(
        translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffEntryFailureMessage')
      );
      expect(endLoadingSpy).toHaveBeenCalled();
      expect(quantityTakeoffManagerFacade.addTakeoffEntry).not.toHaveBeenCalled();
    });

    it('should generate unique IDs for parent and child items', () => {
      mockDxGridInstance();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      const parentId = addTakeoffCall[0].id;
      const childId = addTakeoffCall[1].id;

      expect(parentId).toBeDefined();
      expect(childId).toBeDefined();
      expect(parentId).not.toBe(childId);
    });

    it('should not proceed if grid instance is invalid', () => {
      component.mepGrid = null;

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );

      commitButton.itemClicked({});

      expect(quantityTakeoffManagerFacade.addTakeoffEntry).not.toHaveBeenCalled();
    });

    it('should assign correct estimate ID to both items', () => {
      mockDxGridInstance();

  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);

      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      commitButton.itemClicked({});

      const addTakeoffCall = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
      expect(addTakeoffCall[0].estimateId).toBe(estimate.id);
      expect(addTakeoffCall[1].estimateId).toBe(estimate.id);
    });
  });

  describe('onAddTakeoffItemCancel', () => {
    const estimate = { id: 'estimate-123' } as Estimate;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: jest.fn(),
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
      fixture.detectChanges();
    });

    it('should cancel edit data when cancel button is clicked', () => {
      mockDxGridInstance();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      cancelButton.itemClicked({});

      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
    });

    it('should discard annotation groups when Escape is pressed via grid keydown', () => {
      mockDxGridInstance();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      component.onGridApiReady({ isNewRowActive: signal(true) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];
      const event = {
        event: {
          key: 'Escape',
          stopPropagation: jest.fn(),
        },
      };

      component.gridOptions.onKeyDown(event as any);

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['annotation-1']);
    });

    it('should not discard annotation groups when Escape is pressed via grid keydown and isNewRowActive is false', () => {
      mockDxGridInstance();
  component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      component.onGridApiReady({ isNewRowActive: signal(false) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];
      const event = {
        event: {
          key: 'Escape',
          stopPropagation: jest.fn(),
        },
      };

      component.gridOptions.onKeyDown(event as any);

      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should not discard annotation groups when Enter is pressed via grid keydown', () => {
      mockDxGridInstance();
      component.onGridApiReady({ isNewRowActive: signal(true) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];
      const event = {
        event: {
          key: 'Enter',
          stopPropagation: jest.fn(),
        },
      };

      component.gridOptions.onKeyDown(event as any);

      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should reload annotations for drawing when document Escape keydown is triggered', () => {
      mockDxGridInstance();
      component.onGridApiReady({ isNewRowActive: signal(true) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];
      // Ensure workflow set to addItem so cancellation logic runs
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(annotationsApi.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawing-123');
    });

    it('should not reload annotations for drawing when document Escape keydown is triggered and isNewRowActive is false', () => {
      mockDxGridInstance();
      component.onGridApiReady({ isNewRowActive: signal(false) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(annotationsApi.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should not reload annotations for drawing when document Enter keydown is triggered', () => {
      mockDxGridInstance();
      component.onGridApiReady({ isNewRowActive: signal(true) } as any);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
      ];

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

      expect(annotationsApi.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should clear annotation groups array when cancel button is clicked', () => {
      mockDxGridInstance();
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      component.annotationGroups = [
        { id: 'annotation-1', estimateLineItemId: 'takeoff-1', annotations: [] } as AnnotationGroup<any>,
        { id: 'annotation-2', estimateLineItemId: 'takeoff-2', annotations: [] } as AnnotationGroup<any>,
      ];
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      cancelButton.itemClicked({});

      expect(component.annotationGroups).toEqual([]);
    });

    it('should not discard or reload annotations when no annotation groups exist', () => {
      mockDxGridInstance();
      component.annotationGroups = [];
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      cancelButton.itemClicked({});

      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
      expect(annotationsApi.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should call cancelRun when cancel button is clicked', () => {
      mockDxGridInstance();
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddItem);
      // Provide required preconditions: annotationGroups must be non-empty for cancelRun(true) to execute
      component.selectedDrawing = { id: 'drawing-123' } as any;
      component.annotationGroups = [
        {
          id: 'group-1',
          drawingId: 'drawing-123',
          annotations: [],
          propertyIds: [],
        } as any,
      ];
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      cancelButton.itemClicked({});

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });
  });

  describe('publishTakeoffData', () => {
    let mockPublishResponse$: Subject<{ isSuccess: boolean }>;

    const mockDxGridInstance = () => {
      component.mepGrid = {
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
      mockPublishResponse$ = new Subject<{ isSuccess: boolean }>();
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as any) = mockPublishResponse$.asObservable();
      fixture.detectChanges();
    });

    it('should call beginCustomLoading when publish button is clicked', async () => {
      mockDxGridInstance();
      const beginLoadingSpy = jest.spyOn(component.mepGrid.dxGrid.instance.instance(), 'beginCustomLoading');
      component.selectedEstimateId = 'estimate-123';
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'count', name: 'Count' },
      ];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      expect(beginLoadingSpy).toHaveBeenCalled();
    });

    it('should build correct publish request with estimate id and active columns', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-456';
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'count', name: 'Count' },
        { id: 'documentName', name: 'Document' }, // Should be filtered out
        { id: 'origin', name: 'Origin' }, // Should be filtered out
        { id: 'rowSelector', name: 'Selector' }, // Should be filtered out
      ];
      (gridConfig as any).rowSelector = 'rowSelector';

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      expect(quantityTakeoffManagerFacade.publishTakeoffData).toHaveBeenCalledWith({
        estimateId: 'estimate-456',
        activeColumns: ['id', 'jobModelId', 'estimateId', 'itemDescription', 'count'],
      });
    });

    it('should call endCustomLoading after receiving response', async () => {
      mockDxGridInstance();
      const endLoadingSpy = jest.spyOn(component.mepGrid.dxGrid.instance.instance(), 'endCustomLoading');
      component.selectedEstimateId = 'estimate-111';
      component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      expect(endLoadingSpy).toHaveBeenCalled();
    });

    it('should show success toast when publish is successful', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-222';
      component.activeColumnsList = [{ id: 'count', name: 'Count' }];
      (translocoService.translate as jest.Mock).mockReturnValue('Publish successful');

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      expect(toastService.success).toHaveBeenCalledWith('Publish successful');
      expect(toastService.error).not.toHaveBeenCalled();
    });

    it('should show error toast when publish fails', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-333';
      component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];
      (translocoService.translate as jest.Mock).mockReturnValue('Publish failed');

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: false });
      await publishPromise;

      expect(toastService.error).toHaveBeenCalledWith('Publish failed');
      expect(toastService.success).not.toHaveBeenCalled();
    });

    it('should filter out documentName from active columns', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-444';
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'documentName', name: 'Document Name' },
        { id: 'count', name: 'Count' },
      ];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).not.toContain('documentName');
      expect(request.activeColumns).toContain('itemDescription');
      expect(request.activeColumns).toContain('count');
    });

    it('should filter out origin from active columns', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-555';
      component.activeColumnsList = [
        { id: 'origin', name: 'Origin' },
        { id: 'itemDescription', name: 'Item Description' },
      ];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).not.toContain('origin');
      expect(request.activeColumns).toContain('itemDescription');
    });

    it('should filter out rowSelector from active columns', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-666';
      component.activeColumnsList = [
        { id: 'rowSelector', name: 'Row Selector' },
        { id: 'count', name: 'Count' },
      ];
      (gridConfig as any).rowSelector = 'rowSelector';

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).not.toContain('rowSelector');
      expect(request.activeColumns).toContain('count');
    });

    it('should always include required properties (id, jobModelId, estimateId)', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-777';
      component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).toContain('id');
      expect(request.activeColumns).toContain('jobModelId');
      expect(request.activeColumns).toContain('estimateId');
    });

    it('should handle empty active columns list', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-888';
      component.activeColumnsList = [];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).toEqual(['id', 'jobModelId', 'estimateId']);
    });

    it('should handle 3D property columns in active columns', async () => {
      mockDxGridInstance();
      component.selectedEstimateId = 'estimate-999';
      component.activeColumnsList = [
        { id: 'PropertyName,PSetName_modelId', name: '3D Property', modelId: 'modelId' },
        { id: 'itemDescription', name: 'Item Description' },
      ];

      const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'publishTakeoffDataButton'
      );
      const publishPromise = publishTakeoffDataButton.itemClicked({});
      mockPublishResponse$.next({ isSuccess: true });
      await publishPromise;

      const request = (quantityTakeoffManagerFacade.publishTakeoffData as jest.Mock).mock.calls[0][0];
      expect(request.activeColumns).toContain('PropertyName,PSetName_modelId');
      expect(request.activeColumns).toContain('itemDescription');
    });
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    let mockLinkedAnnotationGroupsSubject: Subject<any>;
    let newRowData: any;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
            getScrollable: jest.fn(),
            repaint: jest.fn(),
            addRow: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: {},
        count: {},
      };

      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      mockLinkedAnnotationGroupsSubject = new Subject<any>();
      (annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as any) =
        mockLinkedAnnotationGroupsSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should add annotation group to annotationGroups array when isNewTakeoffInProgress is true', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      component.annotationGroups = [];

      const mockGroup = {
        id: 'group-123',
        estimateLineItemId: 'item-456',
        annotations: [{ count: 5 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(component.annotationGroups).toHaveLength(1);
      expect(component.annotationGroups[0]).toEqual(mockGroup);
    });

    it('should call setPendingAnnotationGroups with the group when isNewTakeoffInProgress is true', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'count', annotationType: 'count' as any };

      const mockGroup = {
        id: 'group-789',
        estimateLineItemId: 'item-101',
        annotations: [{ count: 10 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(annotationsApi.setPendingAnnotationGroups).toHaveBeenCalledWith([mockGroup]);
    });

    it('should set annotationId and pendingAnnotation false in annotation info', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'length', annotationType: 'length' as any };

      const mockGroup = {
        id: 'group-999',
        estimateLineItemId: 'item-202',
        annotations: [{ length: 25.5 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(newRowData.length.annotationId).toBe('group-999');
      expect(newRowData.length.pendingAnnotation).toBe(false);
      expect(newRowData.length.hasAnnotation).toBe(true);
    });

    it('should set drawingId in annotation info', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'length', annotationType: 'length' as any };

      const mockGroup = {
        id: 'group-999',
        estimateLineItemId: 'item-202',
        annotations: [{ length: 25.5 }],
        drawingId: 'drawing-555',
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(newRowData.length.annotationId).toBe('group-999');
      expect(newRowData.length.pendingAnnotation).toBe(false);
      expect(newRowData.length.hasAnnotation).toBe(true);
      expect(newRowData.length.drawingId).toBe('drawing-555');
    });

    it('should include area value in annotation info when annotationType is area', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'area', annotationType: 'area' as any };

      const mockGroup = {
        id: 'group-area-1',
        estimateLineItemId: 'item-area-1',
        annotations: [{ area: 150.75 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(newRowData.area.annotationId).toBe('group-area-1');
      expect(newRowData.area.pendingAnnotation).toBe(false);
      expect(newRowData.area.value).toBe(150.75);
      expect(newRowData.area.hasAnnotation).toBe(true);
    });

    it('should call resetCurrentAnnotationGroup after updating cell', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'count', annotationType: 'count' as any };

      const mockGroup = {
        id: 'group-reset-1',
        estimateLineItemId: 'item-reset-1',
        annotations: [{ count: 3 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(annotationsApi.resetCurrentAnnotationGroup).toHaveBeenCalled();
    });

    it('should call cancelRun with true after resetting annotation group', () => {
      mockDxGridInstance();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'count', annotationType: 'count' as any };

      const mockGroup = {
        id: 'group-cancel-1',
        estimateLineItemId: 'item-cancel-1',
        annotations: [{ count: 7 }],
      };

      mockLinkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
      });

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
    });
  });

  describe('cancelRunSuccess$', () => {
    let mockCancelRunSuccessSubject: Subject<any>;
    let newRowData: any;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
            getScrollable: jest.fn(),
            repaint: jest.fn(),
            addRow: jest.fn(),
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
      mockCancelRunSuccessSubject = new Subject<any>();
      (sharedGraphicalTakeoffApi.cancelRunSuccess$ as any) = mockCancelRunSuccessSubject.asObservable();

      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: { value: 100, annotationId: 'ann-1', quantityTakeoffId: 'qto-1', pendingAnnotation: false },
        count: { value: 5, annotationId: 'ann-2', quantityTakeoffId: 'qto-2', pendingAnnotation: true },
        area: { value: 50, annotationId: 'ann-3', quantityTakeoffId: 'qto-3', pendingAnnotation: false },
      };

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should reset pending annotation cell while canceling run', () => {
      mockDxGridInstance();

      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };

      mockCancelRunSuccessSubject.next({
        isExternal: undefined,
        groupId: 'group-123',
      });

      expect(newRowData.count).toBeUndefined();
    });
  });

  describe('selectedDrawing$', () => {
    let mockSelectedDrawingSubject: Subject<any>;
    let newRowData: any;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
            getScrollable: jest.fn(),
            repaint: jest.fn(),
            addRow: jest.fn(),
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
      mockSelectedDrawingSubject = new Subject<any>();
      (drawingsApi.selectedDrawing$ as any) = mockSelectedDrawingSubject.asObservable();

      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: { value: 100, annotationId: 'ann-1', quantityTakeoffId: 'qto-1', pendingAnnotation: false },
        count: { value: 5, annotationId: 'ann-2', quantityTakeoffId: 'qto-2', pendingAnnotation: true },
        area: { value: 50, annotationId: 'ann-3', quantityTakeoffId: 'qto-3', pendingAnnotation: false },
      };

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should reset pending annotation cell while selected drawing changes', () => {
      mockDxGridInstance();

      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});

      mockSelectedDrawingSubject.next({
        id: 'drawing-456',
      });

      expect(newRowData.count).toBeUndefined();
    });

    it('should not reset pending annotation cell while selected scale changed from not set to valid', () => {
      mockDxGridInstance();

      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});

      mockSelectedDrawingSubject.next({
        id: 'drawing-456',
        scaleId: 'Not Set',
      });

      newRowData.length.pendingAnnotation = true;
      mockSelectedDrawingSubject.next({
        id: 'drawing-456',
        scaleId: 'scale-123',
      });

      expect(newRowData.count).toBeUndefined();
      expect(newRowData.length).toBeDefined();
    });

    it('should reset pending annotation cell while selected scale changed', () => {
      mockDxGridInstance();

      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      addTakeoffButton.itemClicked({});

      mockSelectedDrawingSubject.next({
        id: 'drawing-456',
        scaleId: 'scale-123',
      });

      newRowData.length.pendingAnnotation = true;
      mockSelectedDrawingSubject.next({
        id: 'drawing-456',
        scaleId: 'scale-456',
      });

      expect(newRowData.count).toBeUndefined();
      expect(newRowData.length).toBeUndefined();
    });
  });

  describe('activeQuantityChanged$', () => {
    let mockActiveQuantityChangedSubject: Subject<{ name: string; annotationType: QuantityAnnotationType }>;
    let newRowData: any;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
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

      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: {},
        count: {},
        area: {},
      };

      mockActiveQuantityChangedSubject = new Subject<{ name: string; annotationType: QuantityAnnotationType }>();
      (quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ as any) =
        mockActiveQuantityChangedSubject.asObservable();
      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture.detectChanges();
    });

    it('should set quantityTakeoffId in cell data when activeQuantityChanged emits', () => {
      mockDxGridInstance();

      mockActiveQuantityChangedSubject.next({ name: 'count', annotationType: QuantityAnnotationType.count });

      expect(newRowData.count.quantityTakeoffId).toBeTruthy();
    });

    it('should set pendingAnnotation to true in cell data when activeQuantityChanged emits', () => {
      mockDxGridInstance();

      mockActiveQuantityChangedSubject.next({ name: 'area', annotationType: QuantityAnnotationType.area });

      expect(newRowData.area.pendingAnnotation).toBe(true);
    });

    it('should set value to null in cell data when activeQuantityChanged emits', () => {
      mockDxGridInstance();

      mockActiveQuantityChangedSubject.next({ name: 'length', annotationType: QuantityAnnotationType.length });

      expect(newRowData.length.value).toBeNull();
    });

    it('should call startTakeoff with correct parameters for count annotation type', () => {
      mockDxGridInstance();

      mockActiveQuantityChangedSubject.next({ name: 'count', annotationType: QuantityAnnotationType.count });

      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        takeoffId: component.activeQuantityTakeoffId,
        itemDescription: undefined,
        annotationGroupType: AnnotationGroupType.manualCountTakeoff,
        isLinkToEstimatingStep: false,
        presentation: 'secondary',
      });
    });

    it('should call repaintRows after updating cell data', () => {
      mockDxGridInstance();

      const repaintSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'repaintRows');

      mockActiveQuantityChangedSubject.next({ name: 'count', annotationType: QuantityAnnotationType.count });

      expect(repaintSpy).toHaveBeenCalledWith([0]);
    });
  });

  describe('takeoffInProgressQty()', () => {
    let newRowData: any;
    let mockTakeoffInProgressQtySignal: WritableSignal<any>;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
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

      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: {},
        count: {},
        area: {},
      };

      mockTakeoffInProgressQtySignal = signal(undefined);
      Object.defineProperty(sharedGraphicalTakeoffApi, 'takeoffInProgressQty', {
        value: mockTakeoffInProgressQtySignal,
        writable: true,
        configurable: true,
      });
      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture.detectChanges();
    });

    it('should update count cell value when takeoffInProgressQty changes for count annotation type', () => {
      mockDxGridInstance();
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };

      mockTakeoffInProgressQtySignal.set({
        totalCount: 10,
        countedCount: 5,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 0,
        countedLength: 0,
        totalArea: 0,
      });
      fixture.detectChanges();

      expect(newRowData.count.value).toBe(5);
    });

    it('should update length cell value when takeoffInProgressQty changes for length annotation type', () => {
      mockDxGridInstance();
      component.activeQuantity = { name: 'length', annotationType: QuantityAnnotationType.length };

      mockTakeoffInProgressQtySignal.set({
        totalCount: 0,
        countedCount: 0,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 100.5,
        countedLength: 75.25,
        totalArea: 0,
      });
      fixture.detectChanges();

      expect(newRowData.length.value).toBe(75.25);
    });

    it('should not update cell value for area annotation type', () => {
      mockDxGridInstance();
      component.activeQuantity = { name: 'area', annotationType: QuantityAnnotationType.area };
      newRowData.area.value = 50;

      mockTakeoffInProgressQtySignal.set({
        totalCount: 0,
        countedCount: 0,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 0,
        countedLength: 0,
        totalArea: 100,
      });
      fixture.detectChanges();

      // Area values are not updated from takeoffInProgressQty - they come from annotation persistence
      expect(newRowData.area.value).toBe(50);
    });

    it('should not update count value when countedCount is null', () => {
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      newRowData.count.value = 10;

      mockTakeoffInProgressQtySignal.set({
        totalCount: 0,
        countedCount: null,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 0,
        countedLength: 0,
        totalArea: 0,
      });
      fixture.detectChanges();

      expect(newRowData.count.value).toBe(10);
    });

    it('should not update length value when countedLength is null', () => {
      component.activeQuantity = { name: 'length', annotationType: QuantityAnnotationType.length };
      newRowData.length.value = 10;

      mockTakeoffInProgressQtySignal.set({
        totalCount: 0,
        countedCount: 0,
        totalSegments: 0,
        countedSegments: 0,
        totalLength: 0,
        countedLength: null,
        totalArea: 0,
      });
      fixture.detectChanges();

      expect(newRowData.length.value).toBe(10);
    });

    it('should not update cell value when qty is null', () => {
      component.activeQuantity = { name: 'count', annotationType: QuantityAnnotationType.count };
      newRowData.count.value = 10;

      mockTakeoffInProgressQtySignal.set(null);
      fixture.detectChanges();

      expect(newRowData.count.value).toBe(10);
    });
  });

  describe('onAddTakeoffElementClick', () => {
    let mockGridInstance;

    beforeEach(() => {
      // Create a mock grid instance with the new methods
      mockGridInstance = {
        navigateToRow: jest.fn().mockResolvedValue(undefined), // Mock the promise
        isRowExpanded: jest.fn(),
        expandRow: jest.fn(),
      };

      // Attach the mock instance to the component
      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;
    });

    it('should do nothing if selectedRow is null', () => {
      // Arrange
      component.selectedRow = null;

      // Act
      component['onAddTakeoffElementClick'](); // Call private method directly

      // Assert
      expect(mockGridInstance.navigateToRow).not.toHaveBeenCalled();
  expect(component['activeWorkflowSubject'].getValue()).toBe((ActiveWorkflow.None);
    });

    it('should do nothing if gridInstance is not available', () => {
      // Arrange
      component.selectedRow = { id: 'row-1' } as QuantityTakeoffItem;
      component.mepGrid.dxGrid.instance = null; // Simulate no instance

      // Act
      component['onAddTakeoffElementClick']();

      // Assert
      // The guard clause fails before any other calls
      expect(mockGridInstance.navigateToRow).not.toHaveBeenCalled();
  expect(component['activeWorkflowSubject'].getValue()).toBe((ActiveWorkflow.None));
    });

    it('should navigate to row, expand it, and dispatch action if not already expanded', fakeAsync(() => {
      // Arrange
      const selectedRow = { id: 'row-123' } as QuantityTakeoffItem;
      component.selectedRow = selectedRow;
      mockGridInstance.isRowExpanded.mockReturnValue(false); // Row is NOT expanded
      // Mock row and detail sibling for render detection
      const masterRow = document.createElement('div');
      const detailRow = document.createElement('div');
      detailRow.classList.add('dx-master-detail-row');
      Object.defineProperty(masterRow, 'nextElementSibling', { value: detailRow });
      mockGridInstance.getRowIndexByKey = jest.fn().mockReturnValue(0);
      mockGridInstance.getRowElement = jest.fn().mockReturnValue(masterRow);
      jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => { cb(0); return 0; });

      // Act
      component['onAddTakeoffElementClick']();
      flush(); // Resolve the promise from navigateToRow

      // Assert
      expect(mockGridInstance.navigateToRow).toHaveBeenCalledWith('row-123');
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.AddElement);
      expect(mockGridInstance.isRowExpanded).toHaveBeenCalledWith('row-123');
      expect(mockGridInstance.expandRow).toHaveBeenCalledWith('row-123'); // <-- Key assertion
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.AddElement);
    }));

    it('should navigate to row and dispatch action, but NOT expand if already expanded', fakeAsync(() => {
      // Arrange
      const selectedRow = { id: 'row-456' } as QuantityTakeoffItem;
      component.selectedRow = selectedRow;
      mockGridInstance.isRowExpanded.mockReturnValue(true); // Row IS expanded
      const masterRow = document.createElement('div');
      const detailRow = document.createElement('div');
      detailRow.classList.add('dx-master-detail-row');
      Object.defineProperty(masterRow, 'nextElementSibling', { value: detailRow });
      mockGridInstance.getRowIndexByKey = jest.fn().mockReturnValue(0);
      mockGridInstance.getRowElement = jest.fn().mockReturnValue(masterRow);
      jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => { cb(0); return 0; });

      // Act
      component['onAddTakeoffElementClick']();
      flush(); // Resolve the promise

      // Assert
      expect(mockGridInstance.navigateToRow).toHaveBeenCalledWith('row-456');
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.AddElement);
      expect(mockGridInstance.isRowExpanded).toHaveBeenCalledWith('row-456');
      expect(mockGridInstance.expandRow).not.toHaveBeenCalled(); // <-- Key assertion
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.AddElement);
    }));
  });

  describe('onAddElementCancelOrCommit', () => {
    let mockGridInstance;

    beforeEach(() => {
      // Setup required data and mocks BEFORE component initialization
      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);
      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

      // Initialize the component to set up gridOptions
      fixture.detectChanges();

      // Create a mock grid instance
      mockGridInstance = {
        cancelEditData: jest.fn(),
      };

      // Attach the mock instance to the component
      component.mepGrid = {
        dxGrid: {
          instance: mockGridInstance,
        },
      } as any;
    })

    it('should set workflow to none when cancel is clicked', () => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      // Act
      cancelButton.itemClicked({});

      // Assert
  expect(component['activeWorkflowSubject'].getValue()).toBe((ActiveWorkflow.None);
    });

    it('should set workflow to none when commit is clicked', () => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );

      // Act
      commitButton.itemClicked({});

      // Assert
  expect(component['activeWorkflowSubject'].getValue()).toBe(ActiveWorkflow.None);
    });

    it('should hide cancel and commit buttons after cancel is clicked', (done) => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      // Act
      cancelButton.itemClicked({});

      // Assert - verify buttons are hidden
      cancelButton.hideItem$.pipe(take(1)).subscribe((hidden) => {
        expect(hidden).toBe(true);
        done();
      });
    });

    it('should hide cancel and commit buttons after commit is clicked', (done) => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );

      // Act
      commitButton.itemClicked({});

      // Assert - verify buttons are hidden
      commitButton.hideItem$.pipe(take(1)).subscribe((hidden) => {
        expect(hidden).toBe(true);
        done();
      });
    });

    it('should restore default toolbar buttons visibility after cancel', (done) => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      const cancelButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelAddTakeoffButton'
      );

      // Act
      cancelButton.itemClicked({});

      // Assert - default buttons should be visible again
      addTakeoffButton.hideItem$.pipe(take(1)).subscribe((hidden) => {
        expect(hidden).toBe(false);
        done();
      });
    });

    it('should restore default toolbar buttons visibility after commit', (done) => {
      // Arrange
      component['activeWorkflowSubject'].next(ActiveWorkflow.AddElement);
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );

      // Act
      commitButton.itemClicked({});

      // Assert - default buttons should be visible again
      addTakeoffButton.hideItem$.pipe(take(1)).subscribe((hidden) => {
        expect(hidden).toBe(false);
        done();
      });
    });
  });

  describe('removeCommittedAnnotationGroup$', () => {
    let mockRemoveCommittedAnnotationGroupSubject: Subject<{ annotationGroupId?: string }>;
    let newRowData: any;

    const mockDxGridInstance = () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return {
                  changes: [
                    {
                      type: 'insert',
                      data: newRowData,
                    },
                  ],
                };
              }
              return undefined;
            }),
            repaintRows: jest.fn(),
            refresh: jest.fn(),
          },
        },
      } as any as MEPGridComponent;
    };

    beforeEach(() => {
      mockRemoveCommittedAnnotationGroupSubject = new Subject<{ annotationGroupId?: string }>();
      (quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup$ as any) =
        mockRemoveCommittedAnnotationGroupSubject.asObservable();

      const estimate = { id: 'estimate-123' } as Estimate;
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      newRowData = {
        itemDescription: 'Test Item',
        itemType: 'other',
        origin: OriginType.manual,
        length: { value: 100, annotationId: 'ann-1', quantityTakeoffId: 'qto-1', hasAnnotation: true },
        count: { value: 5, annotationId: 'ann-2', quantityTakeoffId: 'qto-2', hasAnnotation: true },
        area: { value: 50, annotationId: 'ann-3', quantityTakeoffId: 'qto-3', hasAnnotation: true },
      };

      estimatesApi.selectedEstimate$ = of(estimate);
      drawingsApi.selectedDrawing$ = of({ id: 'drawing-123', connectFileId: 'connect-file-123' } as Drawing);
      gridConfig.initializeConfigurations.mockReturnValue(Promise.resolve());
      gridConfig.getDataSourceConfiguration.mockReturnValue(dataSource);

      quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);
      fixture.detectChanges();
    });

    it('should remove annotation group from array when annotationGroupId is provided', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-1', estimateLineItemId: 'qto-1', annotations: [] } as AnnotationGroup<any>,
        { id: 'group-2', estimateLineItemId: 'qto-2', annotations: [] } as AnnotationGroup<any>,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-1' });

      expect(component.annotationGroups).toHaveLength(1);
      expect(component.annotationGroups[0].estimateLineItemId).toBe('qto-2');
    });

    it('should call discardPendingAnnotationGroups with the removed group id', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-123', estimateLineItemId: 'qto-1', annotations: [] } as AnnotationGroup<any>,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-1' });

      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['group-123']);
    });

    it('should reset cell values when annotation group is removed', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-1', estimateLineItemId: 'qto-2', annotations: [] } as AnnotationGroup<any>,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-2' });

      expect(newRowData.count).toBeUndefined();
    });

    it('should call grid repaintRows after removing annotation', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-1', estimateLineItemId: 'qto-1', annotations: [] } as AnnotationGroup<any>,
      ];
      const repaintRowsSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'repaintRows');

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-1' });

      expect(repaintRowsSpy).toHaveBeenCalledWith([0]);
    });

    it('should not process when annotationGroupId is missing', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-1', estimateLineItemId: 'qto-1', annotations: [] } as AnnotationGroup<any>,
      ];
      const initialLength = component.annotationGroups.length;

      mockRemoveCommittedAnnotationGroupSubject.next({});

      expect(component.annotationGroups).toHaveLength(initialLength);
      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should handle non-existent annotationGroupId', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-1', estimateLineItemId: 'qto-1', annotations: [] } as AnnotationGroup<any>,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'non-existent-id' });

      expect(component.annotationGroups).toHaveLength(1);
      expect(annotationsApi.discardPendingAnnotationGroups).not.toHaveBeenCalled();
    });

    it('should find and reset the correct cell field by quantityTakeoffId', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        { id: 'group-area', estimateLineItemId: 'qto-3', annotations: [] } as AnnotationGroup<any>,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-3' });

      expect(newRowData.area).toBeUndefined();
      expect(newRowData.count.value).toBe(5); // Other fields unchanged
      expect(newRowData.length.value).toBe(100); // Other fields unchanged
    });

    it('should handle annotation group with multiple annotations', () => {
      mockDxGridInstance();
      component.annotationGroups = [
        {
          id: 'group-multi',
          estimateLineItemId: 'qto-1',
          annotations: [{ id: 'ann-1' }, { id: 'ann-2' }, { id: 'ann-3' }],
        } as any,
      ];

      mockRemoveCommittedAnnotationGroupSubject.next({ annotationGroupId: 'qto-1' });

      expect(component.annotationGroups).toHaveLength(0);
      expect(annotationsApi.discardPendingAnnotationGroups).toHaveBeenCalledWith(['group-multi']);
    });
  });
});

function is3DProperty(id: string): boolean {
  return typeof id === 'string' && id.includes(',');
}
