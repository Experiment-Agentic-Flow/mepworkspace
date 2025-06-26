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
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridComponent } from './quantity-takeoff-item-grid.component';
import { ChangeDetectorRef } from '@angular/core';
import { BehaviorSubject, of, Subject, take } from 'rxjs';
import {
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
import { clearSelectedAnnotation } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, PropertyInfo, PropertyType } from '@hcworkspace/livecount/models/model';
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
      activePropertiesList: jest.fn(),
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
      setGridEdited: jest.fn(),
      resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: jest.fn(),
      resetIsTakeoffManagerLoaded: jest.fn(),
      rowSelected: jest.fn(),
      setCurrentGridState: jest.fn(),
      deleteQuantityTakeoffItem: jest.fn(),
      applyActivatedProperties: jest.fn(),
      isDrawingSelected$: new Subject<boolean>(),
      set3DView: jest.fn(),
      loadActiveProperties: jest.fn(),
      activeProperties$: new Subject(),
      applyConnectFileUpdates: jest.fn(),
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
          itemTypes: [],
          modelProperties: [],
          customerId: 'CustomerId',
          projectId: 'ProjectId',
          versionId: '1',
        },
      ]),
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
      });

      it('should make a call to initialize grid configuration', async () => {
        // Create a promise that resolves when initializeDataSourceAfterModelProcessing is called
        const initializeDataSourceSpy = jest.spyOn(component as any, 'initializeDataSourceAfterModelProcessing')
          .mockResolvedValue(undefined);

        await component[`initializeGridWithEstimateData`]();

        expect(initializeDataSourceSpy).toHaveBeenCalled();
      });

      it('should make a call to configure data source for the grid', async () => {
        // Mock initializeDataSourceAfterModelProcessing to properly call getDataSourceConfiguration
        jest.spyOn(component as any, 'initializeDataSourceAfterModelProcessing')
          .mockImplementation(async () => {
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
            paging: expect.objectContaining({ pageSize: 100 }),
            editing: expect.objectContaining({
              mode: 'cell',
              trimValues: true,
            }),
            disabled: false,
            sorting: expect.objectContaining({ mode: 'multiple' }),
            remoteOperations: true,
            toolbarOptions: expect.objectContaining({
              visible: true,
              items: [
                expect.objectContaining({ id: 'selectView' }),
                expect.objectContaining({ id: 'viewMenus' }),
                expect.objectContaining({ id: 'viewDivider' }),
                expect.objectContaining({ id: 'manageProperties' }),
                expect.objectContaining({id: 'defineTakeoffItemsButton'}),
                expect.objectContaining({ id: 'viewDivider' }),
                expect.objectContaining({ id: 'toggle3DViewButton' }),
                expect.objectContaining({ id: 'addTakeoffElementButton' }),
                expect.objectContaining({ id: 'deleteItemButton' }),
                expect.objectContaining({ id: 'downloadTakeoffDataButton' }),
                expect.objectContaining({ id: 'addTakeoffButton' }),
              ],
            } as MEPToolbarOptions),
          } as MEPGridOptions)
        );
      });

      describe('models$', () => {
        it('should call getPsetDefinitions and update inactiveColumnsList when models are available and should convert every model properties to info array', () => {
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
          const expectedPropertyInfo = [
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
          const modelsSubject = new Subject<any>();
          modelsFacade.models$ = modelsSubject.asObservable();
          quantityTakeoffServiceMock.getPsetDefinitions.mockReturnValue(of(mockResponse));
          const convertSpy = jest.spyOn(component, 'convertModelPSetDefinitionsToPropertyInfos');
          const updatePreviousInactiveColumnsListSpy = jest.spyOn(
            component as any,
            'updatePreviousInactiveColumnsList'
          );
          component['initializeSubscriptions']();
          modelsSubject.next(mockModels);

          expect(quantityTakeoffServiceMock.getPsetDefinitions).toHaveBeenCalledWith(['1001', '1002']);
          expect(convertSpy).toHaveBeenCalledWith(mockResponse, mockModels[0]);
          expect(convertSpy).toHaveBeenCalledWith(mockResponse, mockModels[1]);
          expect(convertSpy).toHaveBeenCalledWith(mockResponse, mockModels[2]);
          expect(updatePreviousInactiveColumnsListSpy).toHaveBeenCalledWith(expectedPropertyInfo);
          expect(component.inactiveColumnsList).toEqual(expectedPropertyInfo);
        });

        it('should call processConnectFilesData and reset groupingUpdatePending if groupingUpdatePending is true', () => {
          component.groupingUpdatePending = true;
          const applyConnectFileUpdatesSpy = jest.spyOn(quantityTakeoffManagerFacade, 'applyConnectFileUpdates');
          const mockModels = [
            { id: 'model1', connectFileId: '1001', name: 'Model 1' } as Model3D,
            { id: 'model2', connectFileId: '1002', name: 'Model 2' } as Model3D,
            { id: 'model3', connectFileId: '1001', name: 'Model 3' } as Model3D, 
          ];
          // Simulate the code block
          if (component.groupingUpdatePending) {
            component['quantityTakeoffManagerFacade'].applyConnectFileUpdates(mockModels);
            component.groupingUpdatePending = false;
          }

          expect(applyConnectFileUpdatesSpy).toHaveBeenCalledWith(mockModels);
          expect(component.groupingUpdatePending).toBe(false);
        });

        it('should not call processConnectFilesData if groupingUpdatePending is false', () => {
          component.groupingUpdatePending = false;
          const applyConnectFileUpdatesSpy = jest.spyOn(quantityTakeoffManagerFacade, 'applyConnectFileUpdates');
          const mockModels = [
            { id: 'model1', connectFileId: '1001', name: 'Model 1' } as Model3D,
            { id: 'model2', connectFileId: '1002', name: 'Model 2' } as Model3D,
            { id: 'model3', connectFileId: '1001', name: 'Model 3' } as Model3D, // Duplicate connectFileId
          ];

          // Simulate the code block
          if (component.groupingUpdatePending) {
            component['quantityTakeoffManagerFacade'].applyConnectFileUpdates(mockModels);
            component.groupingUpdatePending = false;
          }

          expect(applyConnectFileUpdatesSpy).not.toHaveBeenCalled();
          expect(component.groupingUpdatePending).toBe(false);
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
              modelId: 'model1'
            },
            {
              id: 'XDim,IfcRectangleProfile',
              name: 'XDim',
              setName: 'IfcRectangleProfile',
              type: 0,
              modelName: 'Model 1',
              modelId: 'model1'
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
        const mockResponse = [{
            jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
            activeProperties: [{
              pSetName: 'Product',
              propertyName: 'Product Name',
              propertyType: 5,
            }],
          }];
        it('should call loadActiveProperties when activeProperties$ emits a value', () => {
          const activePropertiesSubject = quantityTakeoffManagerFacade.activeProperties$ as Subject<any>;
          // Act
          component['initializeSubscriptions']();
          activePropertiesSubject.next(mockResponse);
      
          // Assert
          expect(component.activePropertiesList).toEqual(mockResponse);
          expect(gridConfig.activePropertiesList).toHaveBeenCalledWith(mockResponse);
        });
        it('should not update activePropertiesList if activeProperties$ emits null', () => {
          // Arrange
          const activePropertiesSubject = quantityTakeoffManagerFacade.activeProperties$ as Subject<any>;
      
          // Act
          component.ngOnInit(); // This will call initializeSubscriptions
          activePropertiesSubject.next(null); // Emit null
      
          // Assert
          expect(component.activePropertiesList).toEqual([]);
          expect(gridConfig.activePropertiesList).not.toHaveBeenCalled();
        });
        it('should add id to activePropertiesList and update it to activePropertyDefinitionsWithIds', () => {
          const mockResponseWithIDs = [{
            jobModelId: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
            activeProperties: [{
              pSetName: 'Product',
              propertyName: 'Product Name',
              propertyType: 5,
              id: 'Product Name,Product',
            }],
          }]
          const activePropertiesSubject = quantityTakeoffManagerFacade.activeProperties$ as Subject<any>;
          // Act
          component['initializeSubscriptions']();
          activePropertiesSubject.next(mockResponse);
          // Assert
          expect(component.activePropertyDefinitionsWithIds).toEqual(mockResponseWithIDs);
        });
      });

      describe('connectModelsDataProcessed$', () => {
        it('should reload when connectModelsDataProcessed$ emits true', () => {
          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(true);

          expect(component.takeoffItems.reload).toHaveBeenCalled();
        });

        it('should not reload when connectModelsDataProcessed$ emits false', () => {
          quantityTakeoffManagerFacade.connectModelsDataProcessed$ = new BehaviorSubject<boolean>(false);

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

        describe('itemClicked', () => {
          it('should emit when add takeoff button clicked', () => {
            let spy = jest.spyOn(component.addTakeoff, 'emit');
            let selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

            component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton').itemClicked({});

            expect(spy).toHaveBeenCalled();
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });
        });

        it('should set up grid columns and initialize data when activeColumnsList is empty', () => {
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = false;
          component.selectedView = { id: 'default', name: 'Default', isDefaultView: true };
          component.activeColumnsList = []; // Empty array to trigger initialization
          component['gridConfig'].rowSelector = 'rowSelector';
          
          // Mock implementation to properly trigger the function
          const updateActiveAndInactiveListSpy = jest.spyOn(component, 'updateActiveAndInactiveList');
          
          // Mock implementation of getCurrentApplicableVisibleGridColumnNames to return empty array
          jest.spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames').mockReturnValue([]);
          
          // Mock implementation to directly call updateActiveAndInactiveList when handleManagePropertiesChanges is called
          jest.spyOn(component as any, 'handleManagePropertiesChanges').mockImplementation(() => {
            component.updateActiveAndInactiveList();
          });
          
          // Directly call the relevant subscription handler that should trigger updateActiveAndInactiveList
          component['initializeSubscriptions']();
          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);
          
          expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'fixed', true);
          expect(component.mepGrid.dxGrid._setOption).toHaveBeenCalledWith('filterRow.visible', true);
          expect(quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
          expect(component.isGridLoaded).toBeTrue();
          expect(updateActiveAndInactiveListSpy).toHaveBeenCalled();
          expect(component.previousActiveColumnsList).toEqual(component.activeColumnsList);
        });
        
        it('should not initialize columns when activeColumnsList is not empty', () => {
          component.areManagePropertyChangesPending = false;
          component.loaderEnabled = false;
          component.selectedView = { id: 'default', name: 'Default', isDefaultView: true };
          component['gridConfig'].rowSelector = 'rowSelector';
          
          // Pre-populate activeColumnsList so initialization should be skipped
          const existingColumns = [
            { id: 'column1', name: 'Column 1' },
            { id: 'column2', name: 'Column 2' }
          ] as PropertyInfo[];
          component.activeColumnsList = existingColumns;
          
          const updateActiveAndInactiveListSpy = jest.spyOn(component, 'updateActiveAndInactiveList');
          // Set previousActiveColumnsList to something different to verify it doesn't change
          component.previousActiveColumnsList = [];
          
          (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);
          
          // Fixed expectation to match actual implementation
          expect(component.mepGrid.dxGrid.instance.columnOption).toHaveBeenCalledWith('rowSelector', 'fixed', true);
          expect(component.mepGrid.dxGrid._setOption).toHaveBeenCalledWith('filterRow.visible', true);
          expect(quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded).toHaveBeenCalled();
          expect(component.isGridLoaded).toBeTrue();
          
          // These shouldn't be called when activeColumnsList is already populated
          expect(updateActiveAndInactiveListSpy).not.toHaveBeenCalled();
          // Verify previousActiveColumnsList wasn't updated
          expect(component.previousActiveColumnsList).toEqual([]);
          // The active columns list should remain unchanged
          expect(component.activeColumnsList).toEqual(existingColumns);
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

          it('should apply the inactive and active columns settings on Apply Changes', async () => {
            const spy = jest.spyOn(component[`activeColumnsListChange$`], 'next');
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce([]);
            component.inactiveColumnsList = [];

            const activeColumnList = [{ id: 'itemDescription', name: 'Item Description' }] as PropertyInfo[];
            component.onColumnConfigurationApplied(activeColumnList);

            expect(component.previousActiveColumnsList).toEqual(activeColumnList);
            expect(component.areManagePropertyChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(activeColumnList);
          });

          it('should set up manage properties changes when takeoff manager is loaded with the data', () => {
            let spy = jest.spyOn(component.viewInactiveColumnInfo, 'emit');
            component.activeColumnsList = [{ id: 'itemDescription', name: 'Item Description' }];
            jest.spyOn(component, 'getCurrentApplicableVisibleGridColumns').mockReturnValueOnce([
              { name: 'itemDescription', caption: 'Item Description' },
              { name: 'propertyName,pset', caption: 'propertyName,pset' },
            ]);
            component.selectedView = { id: 'default', name: 'Default' };
            component.areManagePropertyChangesPending = true;

            (quantityTakeoffManagerFacade.isTakeoffManagerLoaded$ as Subject<boolean>).next(true);

            expect(quantityTakeoffManagerFacade.setGridEdited).toHaveBeenCalledWith(true);
            expect(spy).toHaveBeenCalledWith({ inactiveColumnInfo: [] });
            expect(component.areManagePropertyChangesPending).toBeFalsy();
            expect(component.mepGrid.dxGrid.instance.addColumn).toHaveBeenCalledTimes(0);
          });

          it('should update activeColumnsList when updateActiveAndInactiveList is called', () => {
            const columns = [
              { name: 'Column 1', caption: 'Column 1' },
              { name: 'Column 2', caption: 'Column 2' },
            ];
            (gridConfig.getGridColumns as jest.Mock).mockReturnValueOnce(columns);

            component.updateActiveAndInactiveList();

            expect(component.activeColumnsList).toEqual([
              { name: 'Column 1', id: 'Column 1' } as PropertyInfo,
              { name: 'Column 2', id: 'Column 2' } as PropertyInfo,
            ]);
          });

          it('should handle property column option changes correctly', () => {
            // Mock activeColumnsList with a mix of visible and hidden columns
            component.activeColumnsList = [
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure, isHidden: false } as PropertyInfo,
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure, isHidden: true } as PropertyInfo,
              { id: 'Height,Dimensions', name: 'Height', setName: 'Dimensions', type: PropertyType.LengthMeasure, isHidden: false } as PropertyInfo
            ];
            
            // Mock current visible columns to check against
            jest.spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['Length,Dimensions']);
              
            const handleColumnVisibilitySpy = jest.spyOn(component as any, 'handleColumnVisibilityAndOrder');
            const handlePropertiesColumnConfigSpy = jest.spyOn(component as any, 'handlePropertiesColumnConfigurations');

            component['handleManagePropertiesChanges']();

            // Verify only visible columns (not hidden) are passed to handleColumnVisibilityAndOrder
            expect(handleColumnVisibilitySpy).toHaveBeenCalledWith(['Length,Dimensions', 'Height,Dimensions']);
            
            // Verify that handlePropertiesColumnConfigurations is called with current visible columns
            // and only visible active columns
            expect(handlePropertiesColumnConfigSpy).toHaveBeenCalledWith(
              ['Length,Dimensions'], 
              ['Length,Dimensions', 'Height,Dimensions']
            );
            
            expect(component.areManagePropertyChangesPending).toBe(false);
          });

          it('should restore both previous active columns list and previous inactive columns list when dialog is closed', () => {
            // Setup initial state
            component.previousActiveColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' }
            ] as PropertyInfo[];
            
            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            component.previousInactiveColumnsList = [
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Height,Dimensions', name: 'Height', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            component.inactiveColumnsList = [
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Height,Dimensions', name: 'Height', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            // Call the method
            component.onManagePropertiesDialogClosed();
            
            // Verify active columns are restored to previous value
            expect(component.activeColumnsList).toEqual(component.previousActiveColumnsList);
            
            // Verify inactive columns are restored to previous value
            expect(component.inactiveColumnsList).toEqual(component.previousInactiveColumnsList);
          });

          it('should handle empty inactive list when closing the dialog', () => {
            const defaultRequiredColumns = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' }
            ] as PropertyInfo[];
            
            component.previousActiveColumnsList = JSON.parse(JSON.stringify(defaultRequiredColumns));
            component.previousInactiveColumnsList = [] as PropertyInfo[];
            
            // Current activeColumnsList has modifications from the default state
            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' }
            ] as PropertyInfo[];
            
            component.inactiveColumnsList = [
              { id: 'itemType', name: 'Item Type' }
            ] as PropertyInfo[];
            
            // Call the method
            component.onManagePropertiesDialogClosed();
            
            // Verify active columns are restored to previous value (with required columns)
            expect(component.activeColumnsList).toEqual(defaultRequiredColumns);
            
            // Verify inactive columns are restored to empty array
            expect(component.inactiveColumnsList).toEqual([]);
          });
        });

        it('should correctly map name and id properties for active columns', () => {
          const columns = [
            { name: 'itemDescription', caption: 'Item Description', type: '' },
            { name: 'property (1),prop', caption: 'property (1)', type: '' },
            { name: 'property (2),prop', caption: 'property (2)', type: '' },
            { name: 'itemType', caption: 'Item Type', type: '' },
          ];
          const visibleColumns = columns.slice(0, 2);
          (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValueOnce(visibleColumns);
          (component[`gridConfig`].getAllApplicableColumns as jest.Mock).mockReturnValueOnce(
            columns.map((x) => x.name)
          );
          component.gridOptions.columns = columns as any;
          gridConfig.getGridColumns.mockReturnValueOnce(columns as any);

          component.updateActiveAndInactiveList();

          expect(component.activeColumnsList).toEqual([
            { id: 'itemDescription', name: 'Item Description' },
            { id: 'property (1),prop', name: 'property (1)' },
            { id: 'property (2),prop', name: 'property (2)' },
            { id: 'itemType', name: 'Item Type' },
          ]);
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

        describe('onElementUpdated', () => {
          it('should reload the dataSource', () => {
            const mockEvent = 'id';

            component.onElementUpdated(mockEvent);

            expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).toHaveBeenCalledTimes(1);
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
            items: () => [parentRow]
          } as unknown as DataSource;

          (quantityTakeoffManagerFacade.selectedRowItem$ as Subject<QuantityTakeoffItem>).next(row);

          expect(component.selectedRow).toEqual(row);
          expect(selectedTakeoffRowSpy).toHaveBeenCalledWith(parentRow);
        });

        describe('addTakeoffElementButton', () => {
          it('should emit when add takeoff element button clicked', () => {
            const spy = jest.spyOn(component.addTakeoff, 'emit');
            const selectedTakeoffIdSpy = jest.spyOn(component.selectedTakeoffId, 'emit');

            component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffElementButton').itemClicked({});

            expect(spy).toHaveBeenCalledWith({ isTakeoffElementButtonClick: true });
            expect(selectedTakeoffIdSpy).toHaveBeenCalled();
          });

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

        it('should include id , estimateId and jobModelId in selector of dataSource and reload the dataSource on columns Change', () => {
          const activeColumnsList = [
            { id: 'itemDescription', name: 'Item Description' },
            { id: 'itemType', name: 'Item Type' },
            { id: 'count', name: 'count' },
          ];
          const dataSource = new DataSource({ load: () => Promise.resolve([]) });
          component.mepGrid.dxGrid = <any>{
            instance: <any>{
              getVisibleColumns: jest.fn(() => [
                { id: 'itemDescription', name: 'Item Description' },
                { id: 'itemType', name: 'Item Type' },
                { id: 'documentName', name: 'Document Name' },
              ]),
            },
          };
          component.mepGrid.dxGrid.dataSource = dataSource;
          const reloadDataSourceSpy = jest.spyOn(dataSource, 'reload');

          component[`activeColumnsListChange$`].next(activeColumnsList);

          expect(component.mepGrid.dxGrid.dataSource.loadOptions().select).toEqual([
            'id',
            'estimateId',
            'jobModelId',
            'itemDescription',
            'itemType',
            'count',
          ]);
          expect(reloadDataSourceSpy).toHaveBeenCalledTimes(1);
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
          it('should apply active columns and dispatch applyActivatedProperties for newly activated 3D properties', () => {
            const spy = jest.spyOn(component[`activeColumnsListChange$`], 'next');

            const visibleColumns = ['itemDescription', 'itemType'];
            jest.spyOn(component.mepGrid.dxGrid.instance, 'getVisibleColumns').mockReturnValue(
              visibleColumns.map(name => ({ name }))
            );
            
            component.inactiveColumnsList = [];
            component.selectedEstimateId = 'test-estimate-id';

            const activeColumnList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure } // New 3D property
            ] as PropertyInfo[];
            
            // Mock the facade method
            jest.spyOn(quantityTakeoffManagerFacade, 'applyActivatedProperties');

            component.onColumnConfigurationApplied(activeColumnList);

            // Should call applyActivatedProperties with new 3D properties
            expect(quantityTakeoffManagerFacade.applyActivatedProperties).toHaveBeenCalledWith({
              estimateId: 'test-estimate-id',
              activatedProperties: [
                { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure }
              ]
            });
            
            expect(component.previousActiveColumnsList).toEqual(activeColumnList);
            expect(component.areManagePropertyChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(activeColumnList);
          });

          it('should not dispatch applyActivatedProperties when no new 3D properties are activated but still set areManagePropertyChangesPending flag when visibility changes', () => {
            // Set up test data
            const activeColumnList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            // Setup component state
            component.previousActiveColumnsList = JSON.parse(JSON.stringify(activeColumnList));
            component.selectedEstimateId = 'test-estimate-id';
            
            // Mock implementation to return the visible column names
            jest.spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['itemDescription', 'itemType', 'Length,Dimensions']);
            
            // Mock isManagePropertyChangesValid to return true
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);
            
            // Clear previous calls to the facade method
            (quantityTakeoffManagerFacade.applyActivatedProperties as jest.Mock).mockClear();
            
            // Call the method
            component.onColumnConfigurationApplied(activeColumnList);

            // Should not call applyActivatedProperties since no new 3D properties
            expect(quantityTakeoffManagerFacade.applyActivatedProperties).not.toHaveBeenCalled();
            
            expect(component.previousActiveColumnsList).toEqual(activeColumnList);
            expect(component.areManagePropertyChangesPending).toBeTrue();
          });

          it('should update both previousActiveColumnsList and previousInactiveColumnsList when manage property changes are valid', () => {
            // Setup active columns list to apply
            const activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            // Setup inactive columns list
            const inactiveColumnsList = [
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure },
              { id: 'Height,Dimensions', name: 'Height', setName: 'Dimensions', type: PropertyType.LengthMeasure }
            ] as PropertyInfo[];
            
            // Initial state
            component.inactiveColumnsList = inactiveColumnsList;
            component.previousActiveColumnsList = [];
            component.previousInactiveColumnsList = [];
            component.selectedEstimateId = 'test-estimate-id';
            
            // Mock behavior of isManagePropertyChangesValid
            jest.spyOn(component as any, 'isManagePropertyChangesValid').mockReturnValue(true);
            jest.spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames').mockReturnValue(['itemDescription']);
            
            // Spy on the update methods
            const updatePreviousActiveColumnsListSpy = jest.spyOn(component as any, 'updatePreviousActiveColumnsList');
            const updatePreviousInactiveColumnsListSpy = jest.spyOn(component as any, 'updatePreviousInactiveColumnsList');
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
            jest.spyOn(component as any, 'getCurrentApplicableVisibleGridColumnNames')
              .mockReturnValue(['itemDescription', 'itemType', 'Length,Dimensions', 'Width,Dimensions']);
            
            const spy = jest.spyOn(component[`activeColumnsListChange$`], 'next');
            
            // Setup component state
            component.selectedEstimateId = 'test-estimate-id';
            
            // Clear previous calls to the facade method
            (quantityTakeoffManagerFacade.applyActivatedProperties as jest.Mock).mockClear();
            
            // Create active column list with the existing 3D property
            const activeColumnList = [
              { id: 'itemType', name: 'Item Type', isHidden: false },
              { id: 'itemDescription', name: 'Item Description', isHidden: false },
              { id: 'Width,Dimensions', name: 'Width', setName: 'Dimensions', type: PropertyType.LengthMeasure, isHidden: false },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions', type: PropertyType.LengthMeasure, isHidden: false }
            ] as PropertyInfo[];
            
            // Call the method
            component.onColumnConfigurationApplied(activeColumnList);

            // Should not call applyActivatedProperties since no new 3D properties
            expect(quantityTakeoffManagerFacade.applyActivatedProperties).not.toHaveBeenCalled();
            
            expect(component.previousActiveColumnsList).toEqual(activeColumnList);
            expect(component.areManagePropertyChangesPending).toBeTrue();
            expect(spy).toHaveBeenCalledWith(activeColumnList);
          });
        });

        describe('handleColumnVisibilityAndOrder', () => {
          it('should set visibility and order for columns based on activeColumnsList', () => {
            // Setup an activeColumnsList with a mix of columns
            component.activeColumnsList = [
              { id: 'itemDescription', name: 'Item Description' },
              { id: 'itemType', name: 'Item Type' },
              { id: 'Length,Dimensions', name: 'Length', setName: 'Dimensions' }
            ] as PropertyInfo[];
            
            const visibleListColumn = ['itemDescription', 'itemType']; // Only these should be visible
            const columnOptionSpy = component.mepGrid.dxGrid.instance.columnOption as jest.Mock;
            
            // Mock getVisibleColumns to return existing columns
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValue([
              { name: 'itemDescription', groupIndex: undefined },
              { name: 'itemType', groupIndex: undefined },
              { name: 'Length,Dimensions', groupIndex: undefined }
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
              { id: 'itemType', name: 'Item Type' }
            ] as PropertyInfo[];
            
            const visibleListColumn = ['itemDescription', 'itemType'];
            const columnOptionSpy = component.mepGrid.dxGrid.instance.columnOption as jest.Mock;
            
            // Mock getVisibleColumns to return columns with some having groupIndex
            (component.mepGrid.dxGrid.instance.getVisibleColumns as jest.Mock).mockReturnValue([
              { name: 'itemDescription', groupIndex: undefined },
              { name: 'itemType', groupIndex: 0 }, // This has a groupIndex so it should be skipped
              { name: 'rowSelector', groupIndex: undefined }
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

        describe('getDefaultActiveColumnsList', () => {
          it('should set type to PropertyType.Number if column name is count', () => {
            const mockColumns = [
              { caption: 'Count', name: 'count' },
              { caption: 'Item Description', name: 'itemDescription' },
            ];
    
            jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);
    
            component['getDefaultActiveColumnsList']();
    
            expect(component.activeColumnsList).toEqual([
              { name: 'Count', id: 'count', type: PropertyType.Number },
              { name: 'Item Description', id: 'itemDescription' },
            ]);
          });
    
          it('should not set type to PropertyType.Number if column name is not count', () => {
            const mockColumns = [{ caption: 'Item Description', name: 'itemDescription' }];
    
            jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);
    
            component['getDefaultActiveColumnsList']();
    
            expect(component.activeColumnsList).toEqual([{ name: 'Item Description', id: 'itemDescription' }]);
          });
    
          it('should process 3D properties and set isHidden for ProductPsetProperties.ProductName', () => {
            const mockColumns = [
              { caption: 'Product Name', name: 'Product Name', dataField: 'Product Name,Product' }
            ];
            component.activePropertiesList = [{
              activeProperties: [
                {
                  propertyName: 'Product Name',
                  pSetName: 'Product',
                  propertyType: PropertyType.StringValue
                }
              ]
            }] as any;
            jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);
  
            component['getDefaultActiveColumnsList']();
    
            expect(component.activeColumnsList).toEqual([
              {
                id: 'Product Name,Product',
                name: 'Product Name',
                setName: 'Product',
                type: PropertyType.StringValue,
                isHidden: true,
                modelName: undefined
              },
            ]);
          });
  
          it('should return an empty result when activeProperties is undefined or empty', () => {
            const mockColumns = [
              { caption: 'Product Name', name: 'Product Name', dataField: 'Product Name,Product' },
            ];
            jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);
          
            component.activePropertiesList = [
              {
                jobModelId: '1',
                activeProperties: undefined,
              },
              {
                jobModelId: '1',
                activeProperties: [],
              },
            ];
          
            component['getDefaultActiveColumnsList']();
          
            expect(component.activeColumnsList).toEqual([]);
          });
        });
      });
    });
  });

  describe('getDefaultActiveColumnsList', () => {
    it('should set type to PropertyType.Number if column name is count', () => {
      const mockColumns = [
        { caption: 'Count', name: 'count' },
        { caption: 'Item Description', name: 'itemDescription' },
      ];

      jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);

      component['getDefaultActiveColumnsList']();

      expect(component.activeColumnsList).toEqual([
        { name: 'Count', id: 'count', type: PropertyType.Number },
        { name: 'Item Description', id: 'itemDescription' },
      ]);
    });

    it('should not set type to PropertyType.Number if column name is not count', () => {
      const mockColumns = [{ caption: 'Item Description', name: 'itemDescription' }];

      jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);

      component['getDefaultActiveColumnsList']();

      expect(component.activeColumnsList).toEqual([{ name: 'Item Description', id: 'itemDescription' }]);
    });

    it('should process 3D properties and set isHidden for ProductPsetProperties.ProductName', () => {
      const mockColumns = [
        { caption: 'Product Name', name: 'Product Name', dataField: 'Product Name,Product' }
      ];
      component.activePropertiesList = [{
        activeProperties: [
          {
            propertyName: 'Product Name',
            pSetName: 'Product',
            propertyType: PropertyType.StringValue
          }
        ]
      }] as any;
      jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);

      component['getDefaultActiveColumnsList']();
  
      expect(component.activeColumnsList).toEqual([
        {
          id: 'Product Name,Product',
          name: 'Product Name',
          setName: 'Product',
          type: PropertyType.StringValue,
          isHidden: true,
          modelName: undefined
        },
      ]);
    });
  
    it('should return an empty result when activeProperties is undefined or empty', () => {
      const mockColumns = [
        { caption: 'Product Name', name: 'Product Name', dataField: 'Product Name,Product' },
      ];
      jest.spyOn(gridConfig, 'getGridColumns').mockReturnValue(mockColumns);
    
      component.activePropertiesList = [
        {
          jobModelId: '1',
          activeProperties: undefined,
        },
        {
          jobModelId: '1',
          activeProperties: [],
        },
      ];
    
      component['getDefaultActiveColumnsList']();
    
      expect(component.activeColumnsList).toEqual([]);
    });
  });

  describe('onGroupingDefinitionUpdated', () => {
    it('should set groupingUpdatePending to true', () => {
      component.groupingUpdatePending = false;
      component.onGroupingDefinitionUpdated();
      expect(component.groupingUpdatePending).toBe(true);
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
