import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { ChangeDetectorRef, EventEmitter, TemplateRef } from '@angular/core';
import { BehaviorSubject, of, Subject, take } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  OriginType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import DataSource from 'devextreme/data/data_source';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  MEPTemplateDirective,
  MEPToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { CellPreparedEvent } from 'devextreme/ui/data_grid';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { clearSelectedAnnotation, CORE_CONNECT_FILE_ITEM_ATTRIBUTES } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
jest.mock('jquery', () => {
  return {
    __esModule: true,
    $: jest.fn(),
    default: jest.fn(),
  };
});

let component: TakeoffItemGridComponent;
let gridConfig: jest.Mocked<Partial<TakeoffItemGridConfig>>;
let translocoService: jest.Mocked<Partial<TranslocoService>>;
let quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>>;
let stateService: jest.Mocked<Partial<StateService>>;
let quantityTakeoffFacade: jest.Mocked<Partial<QuantityTakeoffFacade>>;
let toastService: jest.Mocked<Partial<MepToastService>>;
let dialogService: jest.Mocked<Partial<MepDialogService>>;
let sessionStorage: jest.Mocked<Partial<SessionStorageService>>;
let mepGridViewsApiService: jest.Mocked<Partial<MepGridViewsApi>>;
let estimatesApi: jest.Mocked<Partial<EstimatesApi>>;
let changeDetectorRef: jest.Mocked<Partial<ChangeDetectorRef>>;
let modelsFacade: jest.Mocked<Partial<ModelsFacade>>;
let quantityTakeoffServiceMock: jest.Mocked<QuantityTakeoffService>;
let modelsApi: jest.Mocked<Partial<ModelsApi>>;

describe(TakeoffItemGridComponent.name, () => {
  beforeEach(async () => {
    gridConfig = {
      initializeConfigurations: jest.fn(),
      updateFieldsToProject: jest.fn(),
      getDataSourceConfiguration: jest.fn(),
      validateGridEditEvent: jest.fn(),
      getPropertiesColumnConfiguration: jest.fn().mockImplementation((value) => value),
      getAllApplicableColumns: jest.fn().mockImplementation(() => []),
      getCustomCellDisplayValue: jest.fn(),
      getGridColumns: jest.fn(),
      setActiveProperties: jest.fn(),
      validEditOperations: [
        ValidEditOperations.filtering,
        ValidEditOperations.orderChange,
        ValidEditOperations.resizing,
        ValidEditOperations.sorting,
      ],
    };
    translocoService = { translate: jest.fn() };
    quantityTakeoffManagerFacade = {
      selectedRowItem$: new Subject<QuantityTakeoffItem>(),
      isTakeoffItemDeleted$: new Subject<boolean>(),
      quantityTakeoffIdsForDeletion$: new Subject<string[]>(),
      isTakeoffManagerLoaded$: new Subject<boolean>(),
      isGridEdited$: new Subject<boolean>(),
      isQuantityRestored$: new Subject<boolean>(),
      connectModelsDataProcessed$: new Subject<boolean>(),
      publishTakeoffDataResponse$: new Subject<{
        isSuccess: boolean;
      }>(),
      setGridEdited: jest.fn(),
      resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: jest.fn(),
      resetIsTakeoffManagerLoaded: jest.fn(),
      rowSelected: jest.fn(),
      setCurrentGridState: jest.fn(),
      deleteQuantityTakeoffItem: jest.fn(),
      isDrawingSelected$: new Subject<boolean>(),
      set3DView: jest.fn(),
      loadActiveProperties: jest.fn(),
      activeProperties$: new Subject(),
      processModelUpdates: jest.fn(),
      publishTakeoffData: jest.fn(),
    };
    stateService = {
      isAnnotationGroupDeleted$: new Subject<boolean>(),
      isAnnotationGroupDeletionFailed$: new Subject<boolean>(),
      isApplicationSettingsGroupExists$: new Subject<boolean>(),
      selectedView$: new Subject<View>(),
      isGridViewUpdated$: new Subject<boolean>(),
      deleteAnnotationGroupsByQuantityTakeoffIds: jest.fn(),
      getAllMepGridViews: jest.fn(),
      setSelectedView: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      updateMepGridView: jest.fn(),
    };
    quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn().mockReturnValue(of([])),
      getActiveProperties: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject<{ payload: QuantityTakeoffItem; type: string }>(),
    };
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
          versionId: '1'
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
    };
    estimatesApi = { selectedEstimate$: new Subject<Estimate>() };
    changeDetectorRef = { detectChanges: jest.fn() };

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
        { provide: ChangeDetectorRef, useValue: changeDetectorRef },
        { provide: TakeoffItemGridConfig, useValue: gridConfig },
        { provide: ModelsFacade, useFactory: () => modelsFacade },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
        { provide: ModelsApi, useValue: modelsApi },
      ],
    }).compileComponents();

    component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;
  });

  beforeEach(() => {
    jest.clearAllMocks();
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
        component[`gridConfig`] = {
          ...component[`gridConfig`],
          ...(getBareMinimumGridConfig() as any),
        };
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

      it('should setup the grid options', async () => {
        await component[`initializeGridWithEstimateData`]();

        expect(component.gridOptions).toEqual(
          expect.objectContaining({
            masterDetail: expect.objectContaining({
              enabled: true,
              template: 'takeoffElementGridTemplate',
            }),
            scrolling: expect.objectContaining({
              showScrollbar: 'onHover',
              rowRenderingMode: 'virtual',
              mode: 'virtual',
            }),
            columnAutoWidth: false,
            paging: expect.objectContaining({
              enabled: true,
              pageSize: 100,
            }),
            editing: expect.objectContaining({
              mode: 'cell',
              trimValues: true,
            }),
            disabled: false,
            sorting: expect.objectContaining({ mode: 'multiple' }),
            remoteOperations: false,
            // Directly assign the mocked dataSource here to match the component's state
            dataSource: dataSource,
            toolbarOptions: expect.objectContaining({
              visible: true,
              items: expect.arrayContaining([
                expect.objectContaining({ id: 'selectView' }),
                expect.objectContaining({ id: 'viewMenus' }),
                expect.objectContaining({ id: 'viewDivider' }),
                expect.objectContaining({ id: 'manageProperties' }),
                expect.objectContaining({ id: 'defineTakeoffItemsButton' }),
                expect.objectContaining({ id: 'viewDivider' }),
                // Use expect.any(String) or 'mock-image-url' for imageSrc
                // Use expect.any(Observable) for disableItem$
                expect.objectContaining({
                  id: 'toggle3DViewButton',
                  imageSrc: 'mock-image-url', // Match the mocked value
                  itemClicked: expect.any(Function), // Ensure it's a function
                }),
                expect.objectContaining({
                  id: 'publishTakeoffDataButton',
                  disableItem$: expect.any(Object), // It's an Observable, check its type
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({
                  id: 'addTakeoffElementButton',
                  disableItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({
                  id: 'deleteItemButton',
                  disableItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({
                  id: 'downloadTakeoffDataButton',
                  disableItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({ id: 'addTakeoffButton' }),
                expect.objectContaining({
                  id: 'cancelTakeoffButton',
                  hideItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({
                  id: 'commitTakeoffButton',
                  hideItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
              ]),
            } as MEPToolbarOptions),
          } as MEPGridOptions)
        );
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
              id: 'ProfileName,IfcRectangleProfile',
              name: 'ProfileName',
              setName: 'IfcRectangleProfile',
              type: 5,
              modelName: 'Model 1',
              modelId: 'model1',
            },
            {
              id: 'XDim,IfcRectangleProfile',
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
              id: 'Material,IfcMaterial',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ]);
        });
        it('should handle connect file definitions with undefined pSetDefinitions', () => {
          const model = { id: 'model1', connectFileId: 'file-2', name: 'Model 1' } as Model3D;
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

          expect(result).toEqual([
            {
              id: 'Material,IfcMaterial',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
          ]);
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
              id: 'Material,IfcMaterial',
              name: 'Material',
              setName: 'IfcMaterial',
              type: PropertyType.StringValue,
              modelName: 'Model 1',
              modelId: 'model1',
            },
            {
              id: 'Width,IfcDimensions',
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
              id: 'ProfileName,IfcRectangleProfile',
              name: 'ProfileName',
              setName: 'IfcRectangleProfile',
              type: 5,
              modelName: 'Model 1',
              modelId: 'model1',
            },
            {
              id: 'XDim,IfcRectangleProfile',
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

      describe('activeProperties$', () => {
        const mockResponse = [
          {
            jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
            activeProperties: [
              {
                pSetName: 'Product',
                propertyName: 'Product Name',
                propertyType: 5,
              },
            ],
          },
        ];
        it('should call loadActiveProperties when activeProperties$ emits a value', () => {
          const activePropertiesSubject = quantityTakeoffManagerFacade.activeProperties$ as Subject<any>;
          // Act
          component['initializeSubscriptions']();
          activePropertiesSubject.next(mockResponse);

          // Assert
          expect(component.activePropertiesList).toEqual(mockResponse);
          expect(gridConfig.setActiveProperties).toHaveBeenCalledWith(mockResponse);
        });
        it('should not update activePropertiesList if activeProperties$ emits null', () => {
          // Arrange
          const activePropertiesSubject = quantityTakeoffManagerFacade.activeProperties$ as Subject<any>;

          // Act
          component.ngOnInit(); // This will call initializeSubscriptions
          activePropertiesSubject.next(null); // Emit null

          // Assert
          expect(component.activePropertiesList).toEqual([]);
          expect(gridConfig.setActiveProperties).not.toHaveBeenCalled();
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
        });

        // describe('itemClicked', () => {
        //   it('should emit when add takeoff button clicked', () => {
        //     let spy = jest.spyOn(component.addTakeoff, 'emit');
        //     let selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

        //     component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton').itemClicked({});

        //     expect(spy).toHaveBeenCalled();
        //     expect(selectedTakeoffIdSpy).toHaveBeenCalled();
        //   });
        // });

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
              message: 'quantityTakeoffFeature.deleteTakeoff.deleteOnlyRemainingElementMessage ',
            });
          });

          it('should delete the item if confirmation is provided from the dialog', (done) => {
            component.selectedRow = selectedRow;
            component.isOnlyRemainingElement = false; // Ensure this is set correctly
            component.deleteTakeoffItem();

            dialogResult.afterClosed$.pipe(take(1)).subscribe(() => {
              expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith(selectedRow.id); // Assert only the id is passed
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

        it('should delete annotation group and show success toast when deleted takeoff item has no annotation', fakeAsync(() => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);

          // Mock the reload method to return a resolved promise
          const reloadPromise = Promise.resolve();
          component.takeoffItems = {
            reload: jest.fn().mockReturnValue(reloadPromise),
            items: jest.fn().mockReturnValue([]),
          } as any;

          // Trigger the events in the correct order
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next([]);

          // Wait for the promise to resolve
          tick();

          // Verify expectations
          expect(component.hasQuantityTakeoffIds).toBeFalsy();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).not.toHaveBeenCalled();
          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
        }));

        it('should show success toast when annotation group deleted successfully', () => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);
          component.hasQuantityTakeoffIds = true;
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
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
          (stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(true);

          expect(stateService.getAllMepGridViews).toHaveBeenCalled();
        });

        it('should set default view as selected view if there are NO application settings available', () => {
          (stateService.isApplicationSettingsGroupExists$ as Subject<boolean>).next(false);

          expect(stateService.setSelectedView).toHaveBeenCalledWith(component.defaultView);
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

          expect(stateService.updateMepGridView).toHaveBeenCalledWith(component.selectedView.id, 'Value', {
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

        it('should reload the dataSource when the quantity is restored', () => {
          (quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(true);

          expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalled();
        });

        it('should not reload the dataSource when the quantity is not restored', () => {
          (quantityTakeoffManagerFacade.isQuantityRestored$ as Subject<boolean>).next(undefined);

          expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).not.toHaveBeenCalled();
        });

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

        // pure coverage test
        describe('ngOnDestroy', () => {
          it('should call the trigger to unsubscribe subscriptions', () => {
            const spy = jest.spyOn(component[`unsubscribe$`], 'next');

            component.ngOnDestroy();

            expect(spy).toHaveBeenCalled();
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
            expect((component as any).gridConfig.setActiveProperties).toHaveBeenCalled();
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

      const updateFieldsToProjectSpy = jest.spyOn(gridConfig, 'updateFieldsToProject');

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
      expect(updateFieldsToProjectSpy).toHaveBeenCalledWith(expectedFieldsToProject);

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

      const updateFieldsToProjectSpy = jest.spyOn(gridConfig, 'updateFieldsToProject');

      // Mock reload method
      const reloadSpy = jest.spyOn(dataSource, 'reload');

      component['initializeSubscriptions']();
      component['activeColumnsListChange$'].next([]);

      // Verify updateFieldsToProject was called with core attributes
      // When activeColumnsList is empty, the visibleColumns array will also be empty
      // so only CORE_CONNECT_FILE_ITEM_ATTRIBUTES should be projected.
      expect(updateFieldsToProjectSpy).toHaveBeenCalledWith(CORE_CONNECT_FILE_ITEM_ATTRIBUTES);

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

  describe('publishTakeoffData', () => {
    beforeEach(() => {
      // Setup grid instance and mock data
      component.mepGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: jest.fn(),
              endCustomLoading: jest.fn()
            })
          }
        }
      } as any;

      // Set up required component properties
      component.selectedEstimateId = 'est123';
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'itemType', name: 'Item Type' },
        { id: 'count', name: 'Count' },
        { id: 'documentName', name: 'Document Name' },
        { id: 'origin', name: 'Origin' },
        { id: 'Length,Dimensions', name: 'Length' }
      ];
      
      // Mock gridConfig.rowSelector
      component['gridConfig'].rowSelector = 'rowSelector';

      // Setup facade responses
      quantityTakeoffManagerFacade.publishTakeoffDataResponse$ = new Subject<{ isSuccess: boolean }>();
      quantityTakeoffManagerFacade.publishTakeoffData = jest.fn();
    });

    it('should build and send the correct request payload', async () => {
      // Arrange
      const buildRequestSpy = jest.spyOn(component as any, 'buildPublishTakeoffDataRequest');
      const handleResponseSpy = jest.spyOn(component as any, 'handlePublishResponse');
      
      // Act - Start the publish process
      const responsePromise = component.publishTakeoffData();
      
      // Assert - Loading indicator started
      expect(component.mepGrid.dxGrid.instance.instance().beginCustomLoading).toHaveBeenCalled();
      
      // Assert - Request built correctly
      expect(buildRequestSpy).toHaveBeenCalled();
      
      // Assert - Facade method called
      expect(quantityTakeoffManagerFacade.publishTakeoffData).toHaveBeenCalled();
      
      // Get the request that was sent to facade
      const request = quantityTakeoffManagerFacade.publishTakeoffData.mock.calls[0][0];
      
      // Assert - Request has correct structure
      expect(request).toHaveProperty('estimateId', 'est123');
      expect(request).toHaveProperty('activeColumns');
      
      // Assert - Required fields are included
      expect(request.activeColumns).toContain('id');
      expect(request.activeColumns).toContain('jobModelId');
      expect(request.activeColumns).toContain('estimateId');
      
      // Assert - Visible columns are included
      expect(request.activeColumns).toContain('itemDescription');
      expect(request.activeColumns).toContain('itemType');
      expect(request.activeColumns).toContain('count');
      expect(request.activeColumns).toContain('Length,Dimensions');
      
      // Assert - Excluded columns are not included
      expect(request.activeColumns).not.toContain('documentName');
      expect(request.activeColumns).not.toContain('origin');
      expect(request.activeColumns).not.toContain('rowSelector');
      
      // Complete the process - Emit response to resolve the promise
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{isSuccess: boolean}>).next({ isSuccess: true });
      
      // Wait for promise to resolve
      await responsePromise;
      
      // Assert - Loading indicator ended
      expect(component.mepGrid.dxGrid.instance.instance().endCustomLoading).toHaveBeenCalled();
      
      // Assert - Response handled
      expect(handleResponseSpy).toHaveBeenCalledWith({ isSuccess: true });
    });

    it('should show success toast when publish is successful', async () => {
      // Arrange
      const successMessage = 'Success message';
      translocoService.translate = jest.fn().mockReturnValue(successMessage);
      
      // Act
      const responsePromise = component.publishTakeoffData();
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{isSuccess: boolean}>).next({ isSuccess: true });
      await responsePromise;
      
      // Assert
      expect(toastService.success).toHaveBeenCalledWith(successMessage);
      expect(translocoService.translate).toHaveBeenCalledWith(expect.stringContaining('publishTakeoffData.successMessage'));
    });

    it('should show error toast when publish fails', async () => {
      // Arrange
      const errorMessage = 'Error message';
      translocoService.translate = jest.fn().mockReturnValue(errorMessage);
      
      // Act
      const responsePromise = component.publishTakeoffData();
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{isSuccess: boolean}>).next({ isSuccess: false });
      await responsePromise;
      
      // Assert
      expect(toastService.error).toHaveBeenCalledWith(errorMessage);
      expect(translocoService.translate).toHaveBeenCalledWith(expect.stringContaining('publishTakeoffData.failureMessage'));
    });

    it('should include required takeoff properties and active columns in the request', () => {
      // Arrange
      const requiredProperties = ['id', 'jobModelId', 'estimateId'];
      
      // Act
      component.publishTakeoffData();
      
      // Assert
      const request = quantityTakeoffManagerFacade.publishTakeoffData.mock.calls[0][0];
      
      // Check all required properties are included
      requiredProperties.forEach(property => {
        expect(request.activeColumns).toContain(property);
      });
      
      // Check that filtered active columns are included
      expect(request.activeColumns).toContain('itemDescription');
      expect(request.activeColumns).toContain('itemType');
      expect(request.activeColumns).toContain('count');
      expect(request.activeColumns).toContain('Length,Dimensions');
    });
  });

  describe('onAddTakeoffItemCancel', () => {
    // Setup runs once before all tests in this describe block
    beforeEach(() => {
      // Create a fresh component instance for each test
      component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;

      // Mock the behavior of isAddNewTakeoffItemRowVisibleSubject
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
      jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');
    });

    it('should call onAddTakeoffItemCancel when cancelTakeoffButton is clicked', () => {
      // Arrange
      const cancelSpy = jest.spyOn(component, 'onAddTakeoffItemCancel');

      // Initialize gridOptions before testing to avoid "Cannot read properties of undefined" error
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [],
        },
      } as MEPGridOptions;

      // Initialize required templates
      component.viewSelector = {} as TemplateRef<any>;
      component.viewMenus = {} as TemplateRef<any>;
      component.dividerTemplate = {} as TemplateRef<any>;
      component.managePropertiesButtonTemplate = {} as TemplateRef<any>;
      component.defineTakeoffItemsButtonTemplate = {} as TemplateRef<any>;

      // Mock getViewToggleButtonImage to avoid implementation details
      jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');

      // Act - call the method to set up toolbar options
      component['setUpToolbarOptions']();

      // Find the cancelTakeoffButton in the toolbar items
      const cancelTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelTakeoffButton'
      );

      // Verify button exists and has an itemClicked handler
      if (cancelTakeoffButton && cancelTakeoffButton.itemClicked) {
        // Simulate button click
        cancelTakeoffButton.itemClicked({} as any);

        // Assert that onAddTakeoffItemCancel was called
        expect(cancelSpy).toHaveBeenCalledTimes(1);
      } else {
        fail('cancelTakeoffButton or itemClicked not found');
      }
    });

    it('should cancel edit data and update visibility when grid is available', () => {
      // Arrange
      const cancelEditDataSpy = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: cancelEditDataSpy,
          },
        },
      } as any;

      // Act
      component.onAddTakeoffItemCancel();

      // Assert
      expect(cancelEditDataSpy).toHaveBeenCalledTimes(1);
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when grid is not available', () => {
      // Arrange - set mepGrid to undefined
      component.mepGrid = undefined as any;

      // Act
      component.onAddTakeoffItemCancel();

      // Assert - should still update visibility
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when dxGrid is not available', () => {
      // Arrange
      component.mepGrid = { dxGrid: undefined } as any;

      // Act
      component.onAddTakeoffItemCancel();

      // Assert
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when instance is not available', () => {
      // Arrange
      component.mepGrid = { dxGrid: { instance: undefined } } as any;

      // Act
      component.onAddTakeoffItemCancel();

      // Assert
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });
  });

  describe('onAddTakeoffItemCommit', () => {
    // Setup runs once before all tests in this describe block
    beforeEach(() => {
      // Mock the behavior of isAddNewTakeoffItemRowVisibleSubject
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
      jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');
    });

    it('should call onAddTakeoffItemCommit when commitTakeoffButton is clicked', () => {
      // Arrange
      const commitSpy = jest.spyOn(component, 'onAddTakeoffItemCommit');

      // Initialize gridOptions before testing to avoid "Cannot read properties of undefined" error
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [],
        },
      } as MEPGridOptions;

      // Initialize required templates
      component.viewSelector = {} as TemplateRef<any>;
      component.viewMenus = {} as TemplateRef<any>;
      component.dividerTemplate = {} as TemplateRef<any>;
      component.managePropertiesButtonTemplate = {} as TemplateRef<any>;
      component.defineTakeoffItemsButtonTemplate = {} as TemplateRef<any>;

      // Mock getViewToggleButtonImage to avoid implementation details
      jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');

      // Act - call the method to set up toolbar options
      component['setUpToolbarOptions']();

      // Find the commitTakeoffButton in the toolbar items
      const commitTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitTakeoffButton'
      );

      // Verify button exists and has an itemClicked handler
      if (commitTakeoffButton && commitTakeoffButton.itemClicked) {
        // Simulate button click
        commitTakeoffButton.itemClicked({} as any);

        // Assert that onAddTakeoffItemCommit was called
        expect(commitSpy).toHaveBeenCalledTimes(1);
      } else {
        fail('commitTakeoffButton or itemClicked not found');
      }
    });

    it('should cancel edit data and update visibility when grid is available', () => {
      // Arrange
      const cancelEditDataSpy = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: cancelEditDataSpy,
          },
        },
      } as any;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(cancelEditDataSpy).toHaveBeenCalledTimes(1);
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when grid is not available', () => {
      // Arrange - set mepGrid to undefined
      component.mepGrid = undefined as any;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert - should still update visibility
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when dxGrid is not available', () => {
      // Arrange
      component.mepGrid = { dxGrid: undefined } as any;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    it('should handle case when instance is not available', () => {
      // Arrange
      component.mepGrid = { dxGrid: { instance: undefined } } as any;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(false);
    });

    // Additional test to check the behavior when saveEditData is implemented in HON-32865
    it('should note that cancelEditData is used temporarily per HON-32865 comment', () => {
      // This test documents the temporary implementation mentioned in the code comment
      // Arrange
      const cancelEditDataSpy = jest.fn();
      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: cancelEditDataSpy,
            saveEditData: jest.fn(), // This would be the expected method in the future
          },
        },
      } as any;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert - Currently using cancelEditData instead of saveEditData
      expect(cancelEditDataSpy).toHaveBeenCalledTimes(1);
      expect(component.mepGrid.dxGrid.instance.saveEditData).not.toHaveBeenCalled();
    });
  });
  
  describe('setUpToolbarOptions', () => {
    let mockGetViewToggleButtonImage: jest.SpyInstance;
    
    beforeEach(() => {
      // Mock getViewToggleButtonImage to avoid implementation details
      mockGetViewToggleButtonImage = jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');
      
      // Set up necessary component properties
      component.viewSelector = {} as TemplateRef<any>;
      component.viewMenus = {} as TemplateRef<any>;
      component.dividerTemplate = {} as TemplateRef<any>;
      component.managePropertiesButtonTemplate = {} as TemplateRef<any>;
      component.defineTakeoffItemsButtonTemplate = {} as TemplateRef<any>;
      
      // Initialize gridOptions
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: []
        }
      } as MEPGridOptions;
    });

    afterEach(() => {
      mockGetViewToggleButtonImage.mockRestore();
    });

    it('should call onAddTakeoffItemOrElementClick without element parameter when addTakeoffButton is clicked', () => {
      // Arrange
      const addSpy = jest.spyOn(component, 'onAddTakeoffItemOrElementClick');

      // Initialize gridOptions before testing to avoid "Cannot read properties of undefined" error
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [],
        },
      } as MEPGridOptions;

      // Initialize required templates
      component.viewSelector = {} as TemplateRef<any>;
      component.viewMenus = {} as TemplateRef<any>;
      component.dividerTemplate = {} as TemplateRef<any>;
      component.managePropertiesButtonTemplate = {} as TemplateRef<any>;
      component.defineTakeoffItemsButtonTemplate = {} as TemplateRef<any>;

      // Mock getViewToggleButtonImage to avoid implementation details
      jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');

      // Act - call the method to set up toolbar options
      component['setUpToolbarOptions']();

      // Find the addTakeoffButton in the toolbar items
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );

      // Verify button exists and has an itemClicked handler
      if (addTakeoffButton && addTakeoffButton.itemClicked) {
        // Simulate button click
        addTakeoffButton.itemClicked({} as any);

        // Assert that onAddTakeoffItemOrElementClick was called without the element parameter
        expect(addSpy).toHaveBeenCalledTimes(1);
        expect(addSpy).toHaveBeenCalledWith(); // No parameter passed means isTakeoffElementButtonClick is undefined
      } else {
        fail('addTakeoffButton or itemClicked not found');
      }
    });

    it('should include all required toolbar items with correct IDs', () => {
      // Act
      component['setUpToolbarOptions']();
      
      // Assert
      const itemIds = component.gridOptions.toolbarOptions.items.map(item => item.id);
      expect(itemIds).toContain('selectView');
      expect(itemIds).toContain('viewMenus');
      expect(itemIds).toContain('viewDivider');
      expect(itemIds).toContain('manageProperties');
      expect(itemIds).toContain('defineTakeoffItemsButton');
      expect(itemIds).toContain('toggle3DViewButton');
      expect(itemIds).toContain('publishTakeoffDataButton');
      expect(itemIds).toContain('addTakeoffElementButton');
      expect(itemIds).toContain('deleteItemButton');
      expect(itemIds).toContain('downloadTakeoffDataButton');
      expect(itemIds).toContain('addTakeoffButton');
      expect(itemIds).toContain('cancelTakeoffButton');
      expect(itemIds).toContain('commitTakeoffButton');
    });

    it('should toggle visibility of addTakeoffButton based on isAddNewTakeoffItemRowVisible$', fakeAsync(() => {
      // Arrange
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
      component.isAddNewTakeoffItemRowVisible$ = component['isAddNewTakeoffItemRowVisibleSubject'].asObservable();
      
      // Act
      component['setUpToolbarOptions']();
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'addTakeoffButton');
      
      let isHidden: boolean | undefined;
      
      if (addTakeoffButton && addTakeoffButton.hideItem$) {
        // Subscribe to the hideItem$ observable to check the value
        addTakeoffButton.hideItem$.subscribe(hidden => {
          isHidden = hidden;
        });
        tick();
        
        // Initially the button should be visible (hideItem$ = false) when isAddNewTakeoffItemRowVisible$ = false
        expect(isHidden).toBe(false);
        
        // Change the value of isAddNewTakeoffItemRowVisibleSubject
        component['isAddNewTakeoffItemRowVisibleSubject'].next(true);
        tick();
        
        // Now the button should be hidden (hideItem$ = true) when isAddNewTakeoffItemRowVisible$ = true
        expect(isHidden).toBe(true);
      } else {
        fail('addTakeoffButton or hideItem$ not found');
      }
    }));

    it('should toggle visibility of cancelTakeoffButton and commitTakeoffButton based on isAddNewTakeoffItemRowVisible$', fakeAsync(() => {
      // Arrange
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
      component.isAddNewTakeoffItemRowVisible$ = component['isAddNewTakeoffItemRowVisibleSubject'].asObservable();
      
      // Act
      component['setUpToolbarOptions']();
      const cancelTakeoffButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'cancelTakeoffButton');
      const commitTakeoffButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'commitTakeoffButton');
      
      let isCancelHidden: boolean | undefined;
      let isCommitHidden: boolean | undefined;
      
      if (cancelTakeoffButton && cancelTakeoffButton.hideItem$ && commitTakeoffButton && commitTakeoffButton.hideItem$) {
        // Subscribe to the hideItem$ observable for both buttons
        cancelTakeoffButton.hideItem$.subscribe(hidden => {
          isCancelHidden = hidden;
        });
        
        commitTakeoffButton.hideItem$.subscribe(hidden => {
          isCommitHidden = hidden;
        });
        tick();
        
        // Initially both buttons should be hidden (hideItem$ = true) when isAddNewTakeoffItemRowVisible$ = false
        expect(isCancelHidden).toBe(true);
        expect(isCommitHidden).toBe(true);
        
        // Change the value of isAddNewTakeoffItemRowVisibleSubject
        component['isAddNewTakeoffItemRowVisibleSubject'].next(true);
        tick();
        
        // Now both buttons should be visible (hideItem$ = false) when isAddNewTakeoffItemRowVisible$ = true
        expect(isCancelHidden).toBe(false);
        expect(isCommitHidden).toBe(false);
      } else {
        fail('cancelTakeoffButton, commitTakeoffButton, or their hideItem$ not found');
      }
    }));

    it('should disable addTakeoffElementButton when no rows are selected', fakeAsync(() => {
      // Arrange
      component['selectedRows'] = new BehaviorSubject<QuantityTakeoffItem[]>([]);
      
      // Act
      component['setUpToolbarOptions']();
      const addElementButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'addTakeoffElementButton');
      
      let isDisabled: boolean | undefined;
      
      if (addElementButton && addElementButton.disableItem$) {
        // Subscribe to the disableItem$ observable
        addElementButton.disableItem$.subscribe(disabled => {
          isDisabled = disabled;
        });
        tick();
        
        // Button should be disabled when no rows are selected
        expect(isDisabled).toBe(true);
        
        // Select a row
        component['selectedRows'].next([{ id: 'test-id' } as QuantityTakeoffItem]);
        tick();
        
        // Button should be enabled when rows are selected
        expect(isDisabled).toBe(false);
      } else {
        fail('addTakeoffElementButton or disableItem$ not found');
      }
    }));

    it('should call onAddTakeoffItemOrElementClick when addTakeoffElementButton is clicked', () => {
      // Arrange
      const addSpy = jest.spyOn(component, 'onAddTakeoffItemOrElementClick');
      
      // Act
      component['setUpToolbarOptions']();
      const addElementButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'addTakeoffElementButton');
      
      if (addElementButton && addElementButton.itemClicked) {
        // Simulate button click
        addElementButton.itemClicked({} as any);
        
        // Assert that onAddTakeoffItemOrElementClick was called with true parameter
        expect(addSpy).toHaveBeenCalledTimes(1);
        expect(addSpy).toHaveBeenCalledWith(true);
      } else {
        fail('addTakeoffElementButton or itemClicked not found');
      }
    });
  });

  describe('setUpToolbarOptions toolbar visibility', () => {
    beforeEach(() => {
      // Create a fresh component instance for each test
      component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;

      // Initialize required properties for toolbar setup
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [],
        },
      } as MEPGridOptions;

      // Initialize required templates
      component.viewSelector = {} as TemplateRef<any>;
      component.viewMenus = {} as TemplateRef<any>;
      component.dividerTemplate = {} as TemplateRef<any>;
      component.managePropertiesButtonTemplate = {} as TemplateRef<any>;
      component.defineTakeoffItemsButtonTemplate = {} as TemplateRef<any>;

      // Mock getViewToggleButtonImage to avoid implementation details
      jest.spyOn(component, 'getViewToggleButtonImage').mockReturnValue('mock-image-url');
    });

    it('should toggle toolbar item visibility based on isAddNewTakeoffItemRowVisibleSubject state', fakeAsync(() => {
      // Setup toolbar options
      component['setUpToolbarOptions']();

      // Find buttons that will be affected by visibility toggle
      const addTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffButton'
      );
      const cancelTakeoffButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'cancelTakeoffButton'
      );

      // Verify buttons were found
      expect(addTakeoffButton).toBeDefined();
      expect(cancelTakeoffButton).toBeDefined();

      // Track visibility state for each button
      let addTakeoffButtonHidden = false;
      let cancelTakeoffButtonHidden = true;

      // Subscribe to the hideItem$ observables
      const addButtonSubscription = addTakeoffButton!.hideItem$!.subscribe((hidden) => {
        addTakeoffButtonHidden = hidden;
      });

      const cancelButtonSubscription = cancelTakeoffButton!.hideItem$!.subscribe((hidden) => {
        cancelTakeoffButtonHidden = hidden;
      });

      // Initial state: isAddNewTakeoffItemRowVisibleSubject is false by default
      // so addTakeoffButton should be visible (hideItem$ = false)
      // and cancelTakeoffButton should be hidden (hideItem$ = true)
      tick();
      expect(addTakeoffButtonHidden).toBe(false);
      expect(cancelTakeoffButtonHidden).toBe(true);

      // Change visibility state to true
      component['isAddNewTakeoffItemRowVisibleSubject'].next(true);
      tick();

      // Now state is flipped: addTakeoffButton should be hidden
      // and cancelTakeoffButton should be visible
      expect(addTakeoffButtonHidden).toBe(true);
      expect(cancelTakeoffButtonHidden).toBe(false);

      // Change visibility state back to false
      component['isAddNewTakeoffItemRowVisibleSubject'].next(false);
      tick();

      // State should be back to initial
      expect(addTakeoffButtonHidden).toBe(false);
      expect(cancelTakeoffButtonHidden).toBe(true);

      // Clean up subscriptions
      addButtonSubscription.unsubscribe();
      cancelButtonSubscription.unsubscribe();
    }));

    it('should apply the same visibility pattern to all related toolbar items', fakeAsync(() => {
      // Setup toolbar options
      component['setUpToolbarOptions']();

      // Find all buttons with visibility controlled by isAddNewTakeoffItemRowVisible$
      const buttonsVisibleWhenNotAdding = [
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'publishTakeoffDataButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'addTakeoffElementButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'deleteItemButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'downloadTakeoffDataButton'),
      ];

      const buttonsVisibleWhenAdding = [
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'cancelTakeoffButton'),
        component.gridOptions.toolbarOptions.items.find((item) => item.id === 'commitTakeoffButton'),
      ];

      // Verify all buttons were found
      buttonsVisibleWhenNotAdding.forEach((button) => expect(button).toBeDefined());
      buttonsVisibleWhenAdding.forEach((button) => expect(button).toBeDefined());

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
      component['isAddNewTakeoffItemRowVisibleSubject'].next(true);
      tick();

      // Verify all visibilities flipped
      expect(hiddenState.notAddingButtons.every((hidden) => hidden === true)).toBe(true);
      expect(hiddenState.addingButtons.every((hidden) => hidden === false)).toBe(true);

      // Clean up all subscriptions
      subscriptions.forEach((sub) => sub.unsubscribe());
    }));
  });

  describe('onAddTakeoffItemOrElementClick', () => {
  let component: TakeoffItemGridComponent;
  
  beforeEach(() => {
    // Create a fresh component instance for each test
    component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;
    
    // Mock the selectedTakeoffId EventEmitter
    component.selectedTakeoffId = new EventEmitter<string>();
    jest.spyOn(component.selectedTakeoffId, 'emit');
    
    // Mock the BehaviorSubject for isAddNewTakeoffItemRowVisible
    component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
    jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');
    
    // Mock addTakeoff EventEmitter
    component.addTakeoff = new EventEmitter();
    jest.spyOn(component.addTakeoff, 'emit');
  });
  
  it('should emit clearSelectedAnnotation when called', () => {
    // Act
    component.onAddTakeoffItemOrElementClick();
    
    // Assert
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
  });

  it('should set isAddNewTakeoffItemRowVisible to true when isTakeoffElementButtonClick is falsy', () => {
    // Act
    component.onAddTakeoffItemOrElementClick();
    
    // Assert
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  });

  it('should not call grid methods when isTakeoffElementButtonClick is true', () => {
    // Arrange
    component.mepGrid = {
      dxGrid: {
        instance: {
          getScrollable: jest.fn(),
          repaint: jest.fn(),
          addRow: jest.fn(),
          refresh: jest.fn()
        }
      }
    } as any;
    
    const repaintSpy = jest.spyOn(component.mepGrid.dxGrid.instance, 'repaint');
    
    // Act
    component.onAddTakeoffItemOrElementClick(true);
    
    // Assert
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(repaintSpy).not.toHaveBeenCalled();
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).not.toHaveBeenCalled();
  });

  it('should scroll to top and add a new row when grid is available', fakeAsync(() => {
    // Arrange
    const scrollToSpy = jest.fn();
    const repaintSpy = jest.fn();
    const addRowSpy = jest.fn();
    const refreshSpy = jest.fn();
    
    component.mepGrid = {
      dxGrid: {
        instance: {
          getScrollable: jest.fn().mockReturnValue({ scrollTo: scrollToSpy }),
          repaint: repaintSpy,
          addRow: addRowSpy,
          refresh: refreshSpy
        }
      }
    } as any;
    
    // Act
    component.onAddTakeoffItemOrElementClick(false);
    
    // Assert - initial actions
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, left: 0 });
    expect(repaintSpy).toHaveBeenCalled();
    
    // Before timeout, these should not be called yet
    expect(addRowSpy).not.toHaveBeenCalled();
    expect(refreshSpy).not.toHaveBeenCalled();
    
    // Fast-forward timeout
    tick(100);
    
    // After timeout, these should be called
    expect(addRowSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  }));
  
  it('should handle case when scrollable is not available', fakeAsync(() => {
    // Arrange
    const repaintSpy = jest.fn();
    const addRowSpy = jest.fn();
    const refreshSpy = jest.fn();
    
    component.mepGrid = {
      dxGrid: {
        instance: {
          getScrollable: jest.fn().mockReturnValue(undefined), // No scrollable
          repaint: repaintSpy,
          addRow: addRowSpy,
          refresh: refreshSpy
        }
      }
    } as any;
    
    // Act
    component.onAddTakeoffItemOrElementClick(false);
    
    // Assert initial actions
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(repaintSpy).toHaveBeenCalled();
    
    // Fast-forward timeout
    tick(100);
    
    // After timeout, these should be called
    expect(addRowSpy).toHaveBeenCalledTimes(1);
    expect(refreshSpy).toHaveBeenCalledTimes(1);
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  }));
  
  it('should handle case when grid is not available', () => {
    // Arrange
    component.mepGrid = undefined as any;
    
    // Act
    component.onAddTakeoffItemOrElementClick(false);
    
    // Assert
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  });
  
  it('should handle case when dxGrid is not available', () => {
    // Arrange
    component.mepGrid = { dxGrid: undefined } as any;
    
    // Act
    component.onAddTakeoffItemOrElementClick(false);
    
    // Assert
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  });
  
  it('should handle case when grid instance is not available', () => {
    // Arrange
    component.mepGrid = { dxGrid: { instance: undefined } } as any;
    
    // Act
    component.onAddTakeoffItemOrElementClick(false);
    
    // Assert
    expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
    expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
  });
});
});

function getBareMinimumGridConfig(): TakeoffItemGridConfig {
  return {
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
  } as TakeoffItemGridConfig;
}
function is3DProperty(id: string): boolean {
  return typeof id === 'string' && id.includes(',');
}
