import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import {
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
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
import { signal } from '@angular/core';
import { BehaviorSubject, EMPTY, of, Subject, take } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  OriginType,
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../application-services/state.service';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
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
import { Model3D, PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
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
      getPropertiesColumnConfiguration: jest
        .fn()
        .mockImplementation((value) => ({ dataField: value, name: value }) as MEPColumnOptions),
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

    const quantityTakeoffGridsCoordinatorService = MockService(QuantityTakeoffGridsCoordinatorService, {
      activeAddTakeoffWorkflow$: EMPTY,
    });

    const quantityTakeoffGridsNewRowManagementService = MockService(QuantityTakeoffGridsNewRowManagementService);

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: StateService, useFactory: () => stateService },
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
        { provide: QuantityTakeoffGridsCoordinatorService, useFactory: () => quantityTakeoffGridsCoordinatorService },
        {
          provide: QuantityTakeoffGridsNewRowManagementService,
          useFactory: () => quantityTakeoffGridsNewRowManagementService,
        },
        provideMockStore({ initialState: {} }),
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
          let loadingSpy: jest.Mock;
          let removeSpy: jest.Mock;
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
            removeSpy = jest.fn();
            loadingSpy = jest.fn();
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
          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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

          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$ as Subject<string[]>).next(['item1', 'item2']);

          expect(component.hasQuantityTakeoffIds).toBeTrue();
          expect(stateService.deleteAnnotationGroupsByQuantityTakeoffIds).toHaveBeenCalledWith(['item1', 'item2']);
        });

        it('should reload grid and show success toast when deleted takeoff item has no annotation (empty array)', fakeAsync(() => {
          const successMessage = 'Success';
          translocoService.translate.mockReturnValueOnce(successMessage);

          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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

          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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
          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeleted$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.success).toHaveBeenCalledWith(successMessage);
          expect(component.selectedRow).toBeNull();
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

          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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

          component.takeoffItems = {
            reload: jest.fn().mockResolvedValue(undefined),
            items: jest.fn().mockResolvedValue([]),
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
          (quantityTakeoffManagerFacade.isTakeoffItemDeleted$ as Subject<boolean>).next(true);
          (stateService.isAnnotationGroupDeletionFailed$ as Subject<boolean>).next(true);

          expect(quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted).toHaveBeenCalled();
          expect(toastService.error).toHaveBeenCalledWith(errorMessage);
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

          expect(mepGridViewsApiService.setSelectedView).toHaveBeenCalledWith(component.allActivePropertiesView);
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
            (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              beginCustomLoading: beingLoadingSpy,
            } as any);
            component.onElementGridUpdating();

            expect(beingLoadingSpy).toHaveBeenCalledTimes(1);
          });
        });

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const endCustomLoadingSpy = jest.fn();
            (component.mepGrid.dxGrid.instance.instance as jest.Mock).mockReturnValueOnce({
              endCustomLoading: endCustomLoadingSpy,
            } as any);
            component.onElementUpdated();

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
      component.mepGrid = {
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
      component.mepGrid = {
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

    it('should show loading when expand cell icon is clicked', () => {
      mockDxGridInstance();

      component.ExpandedRowKeys = [];
      component.gridOptions.onCellPrepared({
        row: {
          isExpanded: true,
          key: 'id-1',
        },
      } as any);

      expect(component.mepGrid.dxGrid.instance.instance().beginCustomLoading).toHaveBeenCalled();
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
      component.mepGrid = {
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

  describe('onAddTakeoffCommit', () => {
    const estimate = { id: 'estimate-123' } as Estimate;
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
    let activeAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;
    let isNewRowInValidSubject: Subject<boolean>;

    beforeEach(() => {
      const dataSource = {
        reload: jest.fn().mockResolvedValue(undefined),
        items: jest.fn().mockImplementation(() => []),
      } as unknown as DataSource;

      activeAddTakeoffWorkflowSubject = new Subject<AddTakeoffWorkflow>();
      isNewRowInValidSubject = new Subject<boolean>();

      const quantityTakeoffGridsNewRowManagementService = TestBed.inject(QuantityTakeoffGridsNewRowManagementService);
      Object.defineProperty(quantityTakeoffGridsNewRowManagementService, 'isNewRowInValid$', {
        value: isNewRowInValidSubject.asObservable(),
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
      const beginLoadingSpy = jest.spyOn(component.mepGrid.dxGrid.instance.instance(), 'beginCustomLoading');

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

    it('should disable commit button when new row is invalid', (done) => {
      mockDxGridInstance();
      const commitButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'commitAddTakeoffButton'
      );
      
      commitButton.disableItem$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTruthy();
        done();
      });

      activeAddTakeoffWorkflowSubject.next(AddTakeoffWorkflow.AddItem);
      isNewRowInValidSubject.next(true);
    });
  });

  describe('onAddTakeoffCancel', () => {
    let mockActiveAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;
    const estimate = { id: 'estimate-123' } as Estimate;

    const mockDxGridInstance = () => {
      component.mepGrid = {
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

  describe('onAddTakeoffElementClick', () => {
    const mockDxGridInstance = () => {
      component.mepGrid = {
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
      component.selectedRow = null;

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});

      // Assert
      expect(component.mepGrid.dxGrid.instance.navigateToRow).not.toHaveBeenCalled();
    });

    it('should do nothing if gridInstance is not available', () => {
      // Arrange
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'addElementToGrid');
      component.selectedRow = { id: 'row-1' } as QuantityTakeoffItem;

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
      component.selectedRow = selectedRow;
      (component.mepGrid.dxGrid.instance.isRowExpanded as jest.Mock).mockImplementation((key) => {
        return key === 'row-123' ? false : true;
      }); // Row NOT expanded

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});
      tick();

      // Assert
      expect(component.mepGrid.dxGrid.instance.navigateToRow).toHaveBeenCalledWith('row-123');
      expect(component.mepGrid.dxGrid.instance.isRowExpanded).toHaveBeenCalledWith('row-123');
      expect(component.mepGrid.dxGrid.instance.expandRow).toHaveBeenCalledWith('row-123');

      requestAnimationFrame(() => {
        expect(quantityTakeoffGridsCoordinatorService.addElementToGrid).toHaveBeenCalledWith('row-123');
      });
    }));

    it('should navigate to row and dispatch action, but NOT expand if already expanded', fakeAsync((done) => {
      // Arrange
      mockDxGridInstance();
      const quantityTakeoffGridsCoordinatorService = TestBed.inject(QuantityTakeoffGridsCoordinatorService);
      jest.spyOn(quantityTakeoffGridsCoordinatorService, 'addElementToGrid');
      const selectedRow = { id: 'row-123' } as QuantityTakeoffItem;
      component.selectedRow = selectedRow;
      (component.mepGrid.dxGrid.instance.isRowExpanded as jest.Mock).mockImplementation((key) => {
        return key === 'row-123' ? true : false;
      }); // Row NOT expanded

      // Act
      const addTakeoffElementButton = component.gridOptions.toolbarOptions.items.find(
        (item) => item.id === 'addTakeoffElementButton'
      );
      addTakeoffElementButton.itemClicked({});
      tick();

      // Assert
      expect(component.mepGrid.dxGrid.instance.navigateToRow).toHaveBeenCalledWith('row-123');
      expect(component.mepGrid.dxGrid.instance.isRowExpanded).toHaveBeenCalledWith('row-123');
      expect(component.mepGrid.dxGrid.instance.expandRow).not.toHaveBeenCalled();

      requestAnimationFrame(() => {
        expect(quantityTakeoffGridsCoordinatorService.addElementToGrid).toHaveBeenCalledWith('row-123');
      });
    }));
  });

  describe('handleManagePropertiesChanges', () => {
    let mockIsTakeoffManagerLoadedSubject: Subject<any>;

    const mockDxGridInstance = () => {
      component.mepGrid = {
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
      mockIsTakeoffManagerLoadedSubject = new Subject<any>();
      (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as any) = mockIsTakeoffManagerLoadedSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.areManagePropertyChangesPending = true;
      component.currentGridStateInfo = {
        columns: [],
      };
    });

    it('should reset takeoff manager loaded flag after handling manage properties changes', (done) => {
      mockDxGridInstance();

      mockIsTakeoffManagerLoadedSubject.next(true);

      requestAnimationFrame(() => {
        expect(quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
        done();
      });
    });

    it('should add new columns to grid options after manage properties changes', (done) => {
      mockDxGridInstance();

      component.gridOptions = {
        columns: [{ dataField: 'existingColumn', name: 'existingColumn' }],
      };
      component.activeColumnsList = [
        { id: 'existingColumn' },
        { id: 'newColumn1' },
        { id: 'newColumn2' },
      ] as PropertyInfo[];

      mockIsTakeoffManagerLoadedSubject.next(true);

      requestAnimationFrame(() => {
        expect(component.gridOptions.columns).toHaveLength(3);
        expect(component.gridOptions.columns).toEqual([
          { dataField: 'existingColumn', name: 'existingColumn' },
          { dataField: 'newColumn1', name: 'newColumn1' },
          { dataField: 'newColumn2', name: 'newColumn2' },
        ]);
        done();
      });
    });

    it('should set default view after manage properties changes', (done) => {
      mockDxGridInstance();
      const spySetDefaultView = jest.spyOn(mepGridViewsApiService, 'setDefaultView');

      component.gridOptions = {
        columns: [{ dataField: 'productName,model1', name: 'productName,model1', caption: 'Product Name' }],
      };
      component.activeColumnsList = [
        { id: 'productName,model1' },
        { id: 'anotherColumn' },
        { id: 'another3DColumn1,model1' },
        { id: 'another3DColumn2,model1' },
      ] as PropertyInfo[];

      mockIsTakeoffManagerLoadedSubject.next(true);

      requestAnimationFrame(() => {
        const defaultView = spySetDefaultView.mock.calls[1][0];
        expect(defaultView.gridConfig.columns[0]).toEqual(
          expect.objectContaining({ dataField: 'rowSelector', name: 'rowSelector', visible: true })
        );
        expect(defaultView.gridConfig.columns[1]).toEqual(
          expect.objectContaining({ dataField: 'productName,model1', name: 'productName,model1', visible: false })
        );
        expect(defaultView.gridConfig.columns[2]).toEqual(
          expect.objectContaining({ dataField: 'anotherColumn', name: 'anotherColumn', visible: true })
        );
        expect(defaultView.gridConfig.columns[3]).toEqual(
          expect.objectContaining({
            dataField: 'another3DColumn1,model1',
            name: 'another3DColumn1,model1',
            visible: true,
          })
        );
        expect(defaultView.gridConfig.columns[4]).toEqual(
          expect.objectContaining({
            dataField: 'another3DColumn2,model1',
            name: 'another3DColumn2,model1',
            visible: true,
          })
        );
        done();
      });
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
        { id: 'another3DColumn1,model1' },
        { id: 'another3DColumn2,model1' },
      ] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', visible: false },
          { dataField: 'anotherColumn', name: 'anotherColumn', visible: true },
        ],
      };

      mockIsTakeoffManagerLoadedSubject.next(true);

      requestAnimationFrame(() => {
        const currentGridState = spySetCurrentGridState.mock.calls[0][0];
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
    });

    it('should refect current grid state info on grid after manage properties changes', (done) => {
      mockDxGridInstance();
      const spyGridState = jest.spyOn(component.mepGrid.dxGrid.instance, 'state');

      component.gridOptions = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', caption: 'Product Name' },
          { dataField: 'anotherColumn', name: 'anotherColumn' },
        ],
      };
      component.activeColumnsList = [
        { id: 'productName,model1' },
        { id: 'anotherColumn', isHidden: true },
        { id: 'another3DColumn1,model1' },
        { id: 'another3DColumn2,model1' },
      ] as PropertyInfo[];
      component.currentGridStateInfo = {
        columns: [
          { dataField: 'productName,model1', name: 'productName,model1', visible: false },
          { dataField: 'anotherColumn', name: 'anotherColumn', visible: true },
        ],
      };

      mockIsTakeoffManagerLoadedSubject.next(true);

      requestAnimationFrame(() => {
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
    });
  });

  describe('selectedView$', () => {
    let mockSelectedViewSubject: Subject<any>;

    const mockDxGridInstance = () => {
      component.mepGrid = {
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
      (stateService.selectedView$ as any) = mockSelectedViewSubject.asObservable();

      fixture = TestBed.createComponent(TakeoffItemGridComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should change grid state when selectedView changes', () => {
      mockDxGridInstance();
      const spyGridState = jest.spyOn(component.mepGrid.dxGrid.instance, 'state');
      const mockView: View = {
        id: 'view-123',
        name: 'Test View',
        gridConfig: {
          columns: [
            { dataField: 'column1', name: 'column1', visible: true },
            { dataField: 'column2,modelA', name: 'column2,modelA', visible: false },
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
        expect.objectContaining({ dataField: 'column1', name: 'column1', visible: true })
      );
      expect(currentGridState.columns[1]).toEqual(
        expect.objectContaining({ dataField: 'column2,modelA', name: 'column2,modelA', visible: false })
      );
      expect(currentGridState.columns[2]).toEqual(
        expect.objectContaining({ dataField: 'column3,modelB', name: 'column3,modelB', visible: false })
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
            { dataField: 'column1', name: 'column1', visible: true },
            { dataField: 'column2,modelA', name: 'column2,modelA', visible: false },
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

      expect(component.activeColumnsList[0]).toEqual(expect.objectContaining({ id: 'column1', isHidden: false }));
      expect(component.activeColumnsList[1]).toEqual(expect.objectContaining({ id: 'column2,modelA', isHidden: true }));
      expect(component.activeColumnsList[2]).toEqual(expect.objectContaining({ id: 'column3,modelB', isHidden: true }));
    });
  });

  describe('activeAddTakeoffWorkflow$', () => {
    let mockActiveAddTakeoffWorkflowSubject: Subject<AddTakeoffWorkflow>;

    const mockDxGridInstance = () => {
      component.mepGrid = {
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

      expect(component.mepGrid.dxGrid.instance.option).toHaveBeenCalledWith('editing.mode', 'cell');
    });

    describe('Toolbar button visibility', () => {
      [AddTakeoffWorkflow.AddItem, AddTakeoffWorkflow.AddElement, AddTakeoffWorkflow.None].forEach((workflow) => {
        it(`should ${workflow === AddTakeoffWorkflow.None ? 'show' : 'hide'} publish takeoff data button when workflow is ${workflow}`, (done) => {
          const publishTakeoffDataButton = component.gridOptions.toolbarOptions.items.find(
            (item) => item.id === 'publishTakeoffDataButton'
          );

          mockActiveAddTakeoffWorkflowSubject.next(workflow);

          publishTakeoffDataButton.hideItem$.subscribe((isHidden) => {
            expect(isHidden).toBe(workflow !== AddTakeoffWorkflow.None);
            done();
          });
        });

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
  });

  describe('addTakeoffEntryResponse$', () => {
    let mockAddTakeoffEntryResponseSubject: Subject<{ isSuccess: boolean }>;
    const mockDxGridInstance = () => {
      component.mepGrid = {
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
});

function is3DProperty(id: string): boolean {
  return typeof id === 'string' && id.includes(',');
}
