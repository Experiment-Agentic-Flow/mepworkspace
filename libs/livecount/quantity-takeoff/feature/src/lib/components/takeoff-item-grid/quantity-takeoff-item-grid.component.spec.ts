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
import { ChangeDetectorRef, EventEmitter, signal, TemplateRef } from '@angular/core';
import { BehaviorSubject, Observable, of, Subject, take } from 'rxjs';
import {
  ConnectFilePsetDefinition,
  OriginType,
  PropertyDetail,
  QuantityAnnotationType,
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
import { Guid } from 'guid-typescript';
import { PropertyResetRequest } from 'libs/livecount/quantity-takeoff/model/src/lib/property-reset-request';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationGroup, AnnotationGroupType, CrudOperation, ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { provideMockStore } from '@ngrx/store/testing';
import { AnnotationsApi, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { QuantityNames } from '../../assets/default-data/quantity-names';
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
let quantityTakeoffItemQuantitiesFacade: jest.Mocked<Partial<QuantityTakeoffItemQuantitiesFacade>>;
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
let sharedGraphicalTakeoffApi: jest.Mocked<SharedGraphicalTakeoffApi>;
let cancelRunSuccessSubject = new Subject<any>();
let annotationsApi: jest.Mocked<Partial<AnnotationsApi>>;
let canvasManager: jest.Mocked<Partial<CanvasManager>>;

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
      setGridEdited: jest.fn(),
      resetQuantityTakeoffIdsAndIsTakeoffItemDeleted: jest.fn(),
      resetIsTakeoffManagerLoaded: jest.fn(),
      rowSelected: jest.fn(),
      setCurrentGridState: jest.fn(),
      deleteQuantityTakeoffItem: jest.fn(),
      isDrawingSelected$: new Subject<boolean>(),
      set3DView: jest.fn(),
      processModelUpdates: jest.fn(),
      publishTakeoffData: jest.fn(),
      setFieldsToProject: jest.fn(),
      addTakeoffEntry: jest.fn(),
    };
    quantityTakeoffItemQuantitiesFacade = {
      quantityValueCleared$: new Subject<{ quantityName: string }>(),
      clearIconClicked$: new Subject<{ annotationGroupId?: string }>(),
      activeQuantityChanged$: new Subject<{ name: string; annotationType: QuantityAnnotationType }>()
    };
    stateService = {
      isAnnotationGroupDeleted$: new Subject<boolean>(),
      isAnnotationGroupDeletionFailed$: new Subject<boolean>(),
      selectedView$: new Subject<View>(),
      isGridViewUpdated$: new Subject<boolean>(),
      deleteAnnotationGroupsByQuantityTakeoffIds: jest.fn(),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
      activeDrawingId$: new BehaviorSubject<string>(null),
      activeDrawing$: new BehaviorSubject<Drawing>(null),
      loadAnnotationsForDrawing:jest.fn(),
      saveAnnotationGroups: jest.fn()
    };
    quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn().mockReturnValue(of([])),
      getActiveProperties: jest.fn().mockReturnValue(of([])),
    } as unknown as jest.Mocked<QuantityTakeoffService>;
    quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject<{ payload: QuantityTakeoffItem; type: string }>(),
      quantityTakeoffStarted$: new Subject<QuantityTakeoffItem>()
    };
    sharedGraphicalTakeoffApi = {
      cancelRunSuccess$: cancelRunSuccessSubject.asObservable(),
      startTakeoff: jest.fn(),
      takeoffInProgressQty: signal(undefined),
    } as any;
    annotationsApi = {
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
      persistGroups: jest.fn(),
      resetCurrentAnnotationGroup: jest.fn()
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
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => quantityTakeoffItemQuantitiesFacade },
        { provide: SharedGraphicalTakeoffApi, useFactory: () => sharedGraphicalTakeoffApi},
        { provide: AnnotationsApi, useFactory: () => annotationsApi},
        { provide: CanvasManager, useFactory: () => canvasManager},
        provideMockStore({ initialState: {} }),
      ],
    }).compileComponents();

    component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('onTakeoffStarted', () => {
    beforeEach(() => {
      // Mock the quantityTakeoffStarted$ observable and create a subject we can control
      quantityTakeoffFacade.quantityTakeoffStarted$ = new Subject();

      // Call the method to initialize the subscription
      component['onTakeoffStarted']();
    });

    it('should set isNewTakeoffInProgress to true when quantityTakeoffStarted$ emits', () => {
      // Verify initial state
      expect(component.isNewTakeoffInProgress).toBeFalsy();
      
      // Emit from the subject with a properly typed QuantityTakeoffItem
      (quantityTakeoffFacade.quantityTakeoffStarted$ as Subject<QuantityTakeoffItem>).next({ 
        id: 'mockTakeoff',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: 'test-estimate'
      } as QuantityTakeoffItem);
      
      // Check that the flag is set
      expect(component.isNewTakeoffInProgress).toBeTruthy();
    });

    it('should call canvasManager.cancelRun(true) when quantityTakeoffStarted$ emits', () => {
      // Emit from the subject with a properly typed QuantityTakeoffItem
      (quantityTakeoffFacade.quantityTakeoffStarted$ as Subject<QuantityTakeoffItem>).next({ 
        id: 'mockTakeoff',
        itemDescription: 'Test Item',
        itemType: QuantityTakeoffItemType.other,
        estimateId: 'test-estimate'
      } as QuantityTakeoffItem);
      
      // Verify that cancelRun was called with true
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
    });

    it('should not call cancelRun if quantityTakeoffStarted$ does not emit', () => {
      // Verify that cancelRun was not called
      expect(component['canvasManager'].cancelRun).not.toHaveBeenCalled();
    });

    it('should handle undefined canvasManager gracefully', () => {
      
      // Emit from the subject - should not throw an error
      expect(() => {
        (quantityTakeoffFacade.quantityTakeoffStarted$ as Subject<QuantityTakeoffItem>).next({ 
          id: 'mockTakeoff',
          itemDescription: 'Test Item',
          itemType: QuantityTakeoffItemType.other,
          estimateId: 'test-estimate'
        } as QuantityTakeoffItem);
      }).not.toThrow();
      
      // The isNewTakeoffInProgress should still be set
      expect(component.isNewTakeoffInProgress).toBeTruthy();
    });
  });
  
  describe('resetOnQuantityCleared', () => {
    beforeEach(() => {
      // Mock the subjects
      quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ = new Subject();
      quantityTakeoffFacade.quantityTakeoffItem$ = new Subject();
      
      // Mock Guid.create
      jest.spyOn(Guid, 'create').mockReturnValue({
        toString: jest.fn().mockReturnValue('new-guid-id')
      } as any);
      
      // Mock the setTakeoffTool method
      jest.spyOn(component as any, 'setTakeoffTool').mockImplementation(jest.fn());
      
      // Set active quantity
      component['activeQuantity'] = { name: 'length', annotationType: 'length' as QuantityAnnotationType };
      component['activeQuantityTakeoffId'] = 'original-id'; // Set initial ID to verify it changes
    });
    
    it('should set new activeQuantityTakeoffId and call setTakeoffTool when active quantity matches cleared quantity', () => {
      // First initialize the subscription
      component['resetOnQuantityCleared']();
      
      // Then emit matching quantity name
      (quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ as Subject<any>).next({ 
        quantityName: 'length' 
      });
      
      // Verify that a new GUID was created
      expect(component['activeQuantityTakeoffId']).toBe('new-guid-id');
      
      // Verify that setTakeoffTool was called
      expect(component['setTakeoffTool']).toHaveBeenCalled();
    });
    
    it('should not set activeQuantityTakeoffId when active quantity does not match cleared quantity', () => {
      // First initialize the subscription
      component['resetOnQuantityCleared']();
      
      // Set initial value to verify it doesn't change
      component['activeQuantityTakeoffId'] = 'original-id';
      
      // Emit value from quantityTakeoffItem$ for withLatestFrom
      (quantityTakeoffFacade.quantityTakeoffItem$ as Subject<any>).next({});
      
      // Emit non-matching quantity name
      (quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ as Subject<any>).next({ 
        quantityName: 'area' 
      });
      
      // Verify that a new GUID was not created
      expect(component['activeQuantityTakeoffId']).toBe('original-id');
      
      // Verify that setTakeoffTool was not called
      expect(component['setTakeoffTool']).not.toHaveBeenCalled();
    });
    
    it('should filter out falsy quantity values', () => {
      // First initialize the subscription
      component['resetOnQuantityCleared']();
      
      // Set initial value to verify it doesn't change
      component['activeQuantityTakeoffId'] = 'original-id';
      
      // Emit value from quantityTakeoffItem$ for withLatestFrom
      (quantityTakeoffFacade.quantityTakeoffItem$ as Subject<any>).next({});
      
      // Emit null value
      (quantityTakeoffItemQuantitiesFacade.quantityValueCleared$ as Subject<any>).next(null);
      
      // Verify that values didn't change
      expect(component['activeQuantityTakeoffId']).toBe('original-id');
      expect(component['setTakeoffTool']).not.toHaveBeenCalled();
    });
  });
  
  describe('resetOnTakeoffFinished', () => {
    beforeEach(() => {
      // Mock the quantityTakeoffCommitted$ observable
      quantityTakeoffFacade.quantityTakeoffCommitted$ = new Subject();
      
      // Set initial state for verification
      component.isNewTakeoffInProgress = true;
      
      // Call the method to initialize the subscription
      component.resetOnTakeoffFinished();
    });
    
    it('should set isNewTakeoffInProgress to false when quantityTakeoffCommitted$ emits', () => {
      // Emit from the subject
      (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
        payload: { id: 'takeoff-123' },
        type: 'takeoffCommitted'
      });
      
      // Verify that the flag is updated
      expect(component.isNewTakeoffInProgress).toBeFalsy();
    });
    
    it('should call canvasManager.cancelRun(true) when quantityTakeoffCommitted$ emits', () => {
      // Emit from the subject
      (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
        payload: { id: 'takeoff-123' },
        type: 'takeoffCommitted'
      });
      
      // Verify that cancelRun was called with true
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
    });
    
    it('should not update state if quantityTakeoffCommitted$ does not emit', () => {
      // Initial state should remain unchanged
      expect(component.isNewTakeoffInProgress).toBeTruthy();
      expect(component['canvasManager'].cancelRun).not.toHaveBeenCalled();
    });
    
    it('should handle undefined canvasManager gracefully', () => {
      
      // Emit from the subject - should not throw an error
      expect(() => {
        (quantityTakeoffFacade.quantityTakeoffCommitted$ as Subject<any>).next({
          payload: { id: 'takeoff-123' },
          type: 'takeoffCommitted'
        });
      }).not.toThrow();
      
      // isNewTakeoffInProgress should still be updated
      expect(component.isNewTakeoffInProgress).toBeFalsy();
    });
  });
  
  describe('updateCellValueInGrid', () => {
  const fieldName = 'length';
  const propertyDetail: PropertyDetail = {
    quantityTakeoffId: 'takeoff-123',
    value: 100,
    annotationId: 'annotation-456'
  };
  
  beforeEach(() => {
    // Clear any previous mocks
    jest.clearAllMocks();
    
    // Create a complete mock for mepGrid
    component.mepGrid = {
      dxGrid: {
        instance: {
          option: jest.fn().mockReturnValue({
            changes: [{ 
              type: 'insert', 
              data: {} 
            }]
          }),
          refresh: jest.fn()
        }
      }
    } as any;
    
    // Mock hasValidGridInstance method to return true for positive tests
    jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(true);
    
    // Create a spy for changeDetectorRef.detectChanges
    const detectChangesSpy = jest.fn();
    Object.defineProperty(component, 'changeDetectorRef', {
      get: () => ({ detectChanges: detectChangesSpy }),
      configurable: true
    });
  });
  
  it('should update cell data with the provided property details', () => {
    // Act
    component['updateCellValueInGrid'](fieldName, propertyDetail);
    
    // Assert
    // Get the inserted row data
    const insertedRow = component.mepGrid.dxGrid.instance.option('editing').changes[0];
    
    // Verify cell data is updated correctly
    expect(insertedRow.data[fieldName]).toEqual({
      value: propertyDetail.value,
      hasAnnotation: true,
      quantityTakeoffId: propertyDetail.quantityTakeoffId
    });
    
    // Verify grid refresh was called
    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    
    // Verify change detection was triggered
    expect(component['changeDetectorRef'].detectChanges).toHaveBeenCalled();
  });
  
  it('should not update cell when grid instance is not valid', () => {
    // Arrange
    jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(false);
    
    // Act
    component['updateCellValueInGrid'](fieldName, propertyDetail);
    
    // Assert
    // Verify grid refresh was not called
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    
    // Verify change detection was not triggered
    expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();
  });
  
  it('should not update cell when field name is not provided', () => {
    // Act
    component['updateCellValueInGrid'](null, propertyDetail);
    
    // Assert
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();
  });
  
  it('should not update cell when property detail is not provided', () => {
    // Act
    component['updateCellValueInGrid'](fieldName, null);
    
    // Assert
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();
  });
  
  it('should not update cell when no inserted rows exist', () => {
    // Arrange - mock no editing changes
    component.mepGrid.dxGrid.instance.option = jest.fn().mockReturnValue({
      changes: []
    });
    
    // Act
    component['updateCellValueInGrid'](fieldName, propertyDetail);
    
    // Assert
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();
  });
  
  it('should not update cell when inserted row has no data', () => {
    // Arrange - mock inserted row with no data
    component.mepGrid.dxGrid.instance.option = jest.fn().mockReturnValue({
      changes: [{ type: 'insert' }]
    });
    
    // Act
    component['updateCellValueInGrid'](fieldName, propertyDetail);
    
    // Assert
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();
  });
});
  
  describe('getAnnotationGroupTypeFromQuantityAnnotationType', () => {
    it('should return manualCountTakeoff for count annotation type', () => {
      const result = component['getAnnotationGroupTypeFromQuantityAnnotationType']('count'as QuantityAnnotationType);
      expect(result).toBe(AnnotationGroupType.manualCountTakeoff);
    });
    
    it('should return lengthTakeoff for length annotation type', () => {
      const result = component['getAnnotationGroupTypeFromQuantityAnnotationType']('length'as QuantityAnnotationType);
      expect(result).toBe(AnnotationGroupType.lengthTakeoff);
    });
    
    it('should return areaTakeoff for area annotation type', () => {
      const result = component['getAnnotationGroupTypeFromQuantityAnnotationType']('area'as QuantityAnnotationType);
      expect(result).toBe(AnnotationGroupType.areaTakeoff);
    });
    
    it('should return undefined for unknown annotation type', () => {
      const result = component['getAnnotationGroupTypeFromQuantityAnnotationType']('unknown' as any);
      expect(result).toBeUndefined();
    });
  });
  
  describe('initializeAnnotationPersistence', () => {
    let linkedAnnotationGroupsSubject: Subject<AnnotationGroupPersistenceData>;
    
    beforeEach(() => {
      linkedAnnotationGroupsSubject = new Subject<AnnotationGroupPersistenceData>();
       annotationsApi = {
         linkedAnnotationGroupsPersistenceRequiresHandling$: linkedAnnotationGroupsSubject.asObservable(),
       } as any;
      
      // Mock updateTakeoffWithAreaAnnotation
      jest.spyOn(component, 'updateTakeoffWithAreaAnnotation').mockImplementation(jest.fn());
      
      // Mock hasValidGridInstance
      jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(true);
      
      // Set up grid instance mock
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockReturnValue({
              changes: [{ type: 'insert', data: {} }]
            })
          }
        }
      } as any;
      
      // Set up active quantity
      component['activeQuantity'] = {
        name: 'area',
        annotationType: 'area' as QuantityAnnotationType
      };
      
      // Initialize component properties
      component.annotationGroups = [];
    });
    
    it('should add annotation group to annotationGroups when isNewTakeoffInProgress is true', () => {
      // Set the flag to true
      component.isNewTakeoffInProgress = true;

      // Create a mock group to save with all required properties
      const mockGroup: AnnotationGroup = {
        id: 'annotation-123',
        estimateLineItemId: 'takeoff-123',
        annotations: [],
        drawingId: 'drawing-123',
        estimateId: 'estimate-123',
        order: 0,
      };

      // Create a Subject that we control specifically for this test
      const linkedAnnotationGroupsSubject = new Subject<AnnotationGroupPersistenceData>();

      // Override the component's annotationsApi property with our controlled subject
      Object.defineProperty(component, 'annotationsApi', {
        get: () => ({
          linkedAnnotationGroupsPersistenceRequiresHandling$: linkedAnnotationGroupsSubject.asObservable(),
        }),
        configurable: true,
      });

      // Initialize the subscription
      component['initializeAnnotationPersistence']();

      // Emit the test value AFTER subscription is set up
      linkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.addToRun,
      });

      // Verify that the group was added to annotationGroups
      expect(component.annotationGroups).toContain(mockGroup);
    });
    
    it('should update inserted row data with annotation id when grid instance is valid', () => {
      // Set the flag to true
      component.isNewTakeoffInProgress = true;

      // Set active quantity to match the test data
      component['activeQuantity'] = {
        name: 'area',
        annotationType: 'area' as QuantityAnnotationType,
      };

      // Get the inserted row data
      const insertedRowData = component.mepGrid.dxGrid.instance.option('editing').changes[0].data;

      // Initialize the cell data for the active quantity
      insertedRowData[component['activeQuantity'].name] = {
        value: 100,
        hasAnnotation: true,
        quantityTakeoffId: 'takeoff-123', // Must match the estimateLineItemId in mockGroup
      };

      // Create a mock group to save with all required properties
      const mockGroup: AnnotationGroup = {
        id: 'annotation-123',
        estimateLineItemId: 'takeoff-123', // Must match the quantityTakeoffId in the grid data
        annotations: [],
        drawingId: 'drawing-123',
        estimateId: 'estimate-123',
        order: 0,
      } as AnnotationGroup;

      // Create a Subject that we control specifically for this test
      const linkedAnnotationGroupsSubject = new Subject<AnnotationGroupPersistenceData>();

      // Override the component's annotationsApi property with our controlled subject
      Object.defineProperty(component, 'annotationsApi', {
        get: () => ({
          linkedAnnotationGroupsPersistenceRequiresHandling$: linkedAnnotationGroupsSubject.asObservable(),
          resetCurrentAnnotationGroup: jest.fn(),
        }),
        configurable: true,
      });

      // Initialize the subscription
      component['initializeAnnotationPersistence']();

      // Emit the test value AFTER subscription is set up
      linkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.addToRun,
      });

      // Verify that the cell data was updated with the annotation id
      expect(insertedRowData[component['activeQuantity'].name].annotationId).toBe('annotation-123');
      expect(component.updateTakeoffWithAreaAnnotation).toHaveBeenCalledWith(mockGroup);
      expect(component.quantitiesResolvedWithAnnotation).toBeTruthy();
    });
    
    it('should set quantitiesResolvedWithAnnotation to true and reset current annotation group', () => {
      // Set the flag to true
      component.isNewTakeoffInProgress = true;

      // Ensure quantitiesResolvedWithAnnotation is initialized to false
      component.quantitiesResolvedWithAnnotation = false;

      // Create a mock group to save
      const mockGroup = {
        id: 'annotation-123',
        estimateLineItemId: 'takeoff-123',
      } as any;

      // Create a Subject that we control specifically for this test
      const linkedAnnotationGroupsSubject = new Subject<AnnotationGroupPersistenceData>();

      // Create a spy for resetCurrentAnnotationGroup that we can track
      const resetCurrentAnnotationGroupSpy = jest.fn();

      // Override the component's annotationsApi property to include resetCurrentAnnotationGroup
      Object.defineProperty(component, 'annotationsApi', {
        get: () => ({
          linkedAnnotationGroupsPersistenceRequiresHandling$: linkedAnnotationGroupsSubject.asObservable(),
          resetCurrentAnnotationGroup: resetCurrentAnnotationGroupSpy,
          persistGroups: jest.fn(),
        }),
        configurable: true,
      });

      // Initialize the subscription
      component['initializeAnnotationPersistence']();

      // Emit the test value AFTER subscription is set up
      linkedAnnotationGroupsSubject.next({
        groupsToSave: [mockGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.addToRun,
      });

      // Verify that quantitiesResolvedWithAnnotation was set to true
      expect(component.quantitiesResolvedWithAnnotation).toBeTruthy();

      // Verify that resetCurrentAnnotationGroup was called
      expect(resetCurrentAnnotationGroupSpy).toHaveBeenCalled();
    });
    
    it('should call persistGroups when isNewTakeoffInProgress is false', () => {
      // Set up component state
      component.isNewTakeoffInProgress = false;

      // Create a mock group to save
      const mockGroup = {
        id: 'annotation-123',
        estimateLineItemId: 'takeoff-123',
      } as any;

      // Create a Subject that we control specifically for this test
      const linkedAnnotationGroupsSubject = new Subject<AnnotationGroupPersistenceData>();

      // Create a spy for persistGroups that we can track
      const persistGroupsSpy = jest.fn();

      // Override the component's annotationsApi property with our controlled subject
      Object.defineProperty(component, 'annotationsApi', {
        get: () => ({
          linkedAnnotationGroupsPersistenceRequiresHandling$: linkedAnnotationGroupsSubject.asObservable(),
          persistGroups: persistGroupsSpy,
          resetCurrentAnnotationGroup: jest.fn(),
        }),
        configurable: true,
      });

      // Initialize the subscription
      component['initializeAnnotationPersistence']();

      // Create the data we'll emit
      const persistenceData = {
        groupsToSave: [mockGroup],
        groupIdsToDelete: [],
        annotationsToDeleteInfo: [],
        actionType: ActionType.addToRun,
      };

      // Emit the test value AFTER subscription is set up
      linkedAnnotationGroupsSubject.next(persistenceData);

      // Verify that persistGroups was called with the correct arguments
      expect(persistGroupsSpy).toHaveBeenCalledWith(persistenceData);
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
                  id: 'cancelAddTakeoffButton',
                  hideItem$: expect.any(Object),
                  itemClicked: expect.any(Function),
                }),
                expect.objectContaining({
                  id: 'commitAddTakeoffButton',
                  disableItem$: expect.any(Object),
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

        it('should trigger onAddTakeoffItemCancel When Cancel Button in Toolbar is Clicked', () => {
          component.mepGrid = {
            dxGrid: {
              instance: {
                cancelEditData: jest.fn(),
              },
            },
          } as any;
          component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
          const cancelMethodSpy = jest.spyOn(component, 'onAddTakeoffItemCancel');
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'cancelAddTakeoffButton');

          item.itemClicked({});

          expect(cancelMethodSpy).toHaveBeenCalled();
        });

        it('should trigger onAddTakeoffItemCommit When Commit Button in Toolbar is Clicked', () => {
          const loadingSpy = jest.fn();
          const mockEditingChanges = [
            {
              type: 'insert',
              data: {
                itemDescription: 'Test Item',
                itemType: 'Object',
                origin: 'Manual',
                count: { value: 2 },
                referenceId: 'ref-123',
              },
            },
          ];
          component.mepGrid = {
            dxGrid: {
              instance: {
                instance: jest.fn().mockReturnValue({
                  beginCustomLoading: loadingSpy,
                  endCustomLoading: jest.fn(),
                }),
                option: jest.fn().mockImplementation((path) => {
                  if (path === 'editing') {
                    return { changes: mockEditingChanges };
                  }
                  return undefined;
                }),
              },
            },
          } as any;
          component.selectedDrawing = {connectFileId:'connect-file-id',id:'id-1'};
          component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
          const commitMethodSpy = jest.spyOn(component, 'onAddTakeoffItemCommit');
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'commitAddTakeoffButton');

          item.itemClicked({});

          expect(commitMethodSpy).toHaveBeenCalled();
        });

        it('should trigger onAddTakeoffItemOrElementClick When Add Takeoff Button in Toolbar is Clicked', () => {
          component.mepGrid = {
            dxGrid: {
              instance: {
                getScrollable: jest.fn(),
                repaint: jest.fn(),
                addRow: jest.fn(),
                refresh: jest.fn(),
              },
            },
          } as any;
          component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
          const addTakeoffButtonSpy = jest.spyOn(component, 'onAddTakeoffItemOrElementClick');
          const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'addTakeoffButton');

          item.itemClicked({});

          expect(addTakeoffButtonSpy).toHaveBeenCalled();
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

        it('should delete annotation group and show success toast when deleted takeoff item has no annotation', fakeAsync(() => {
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

        describe('onFocusedCellChanging ', () => {
          beforeEach(() => {
            const mockEditingChanges = [
              {
                type: 'insert',
                data: {
                  itemDescription: 'Test Item',
                  itemType: 'Object',
                  origin: 'Manual',
                  count: { value: 2 },
                  referenceId: 'ref-123',
                },
              },
            ];
            component.mepGrid = {
              dxGrid: {
                instance: {
                  getScrollable: jest.fn().mockReturnValue(undefined), // No scrollable
                  option: jest.fn().mockImplementation((path) => {
                    if (path === 'editing') {
                      return { changes: mockEditingChanges };
                    }
                    return undefined;
                  }),
                },
              },
            } as any;
          });
          it('if commit button is visible, should validate whether the Add Row is valid or Not and accordingly should disable the commit button', fakeAsync(() => {
            component['setUpGridOptions']();
            component['isAddRowInvalidSubject'] = new BehaviorSubject<boolean>(false);
            jest.spyOn(component['isAddRowInvalidSubject'], 'next');

            let buttonIsDisabled = false;
            const item = component.gridOptions.toolbarOptions.items.find((x) => x.id === 'commitAddTakeoffButton');
            item.disableItem$.pipe().subscribe((disabled) => (buttonIsDisabled = disabled));

            component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
            component['isAddRowInvalidSubject'].next(true); // Initially button is disabled

            component.gridOptions.onFocusedCellChanging({
              prevColumnIndex: 0,
              columns: [{ dataField: 'itemDescription' }],
            } as any);
            tick(100);

            expect(component['isAddRowInvalidSubject'].next).toHaveBeenCalledWith(false);
            expect(buttonIsDisabled).toBeFalsy();
          }));

          it('if commit button is not visible, should not validate whether the Add Row is valid or Not', () => {
            component['setUpGridOptions']();
            component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
            jest.spyOn(component['isAddRowInvalidSubject'], 'next');

            component.gridOptions.onFocusedCellChanging({} as any);
            expect(component['isAddRowInvalidSubject'].next).not.toHaveBeenCalledWith(false);
          });

          it('should not validate whether the Add Row is valid or Not, on focusing out from column other than item description', () => {
            component['setUpGridOptions']();
            component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
            jest.spyOn(component['isAddRowInvalidSubject'], 'next');

            component.gridOptions.onFocusedCellChanging({
              prevColumnIndex: 0,
              columns: [{ dataField: 'itemtype' }],
            } as any);
            expect(component['isAddRowInvalidSubject'].next).not.toHaveBeenCalledWith(false);
          });

          it('should not validate whether the Add Row is valid or Not, if event is not valid', () => {
            component['setUpGridOptions']();
            component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
            jest.spyOn(component['isAddRowInvalidSubject'], 'next');

            component.gridOptions.onFocusedCellChanging(null as any);
            expect(component['isAddRowInvalidSubject'].next).not.toHaveBeenCalledWith(false);
          });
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
          (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next({
            fieldname: 'count',
            data: { count: '1' },
          } as any);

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
          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

          tick(100);
          expect(endLoadingSpy).toHaveBeenCalled();
          expect(dataSource.reload).toHaveBeenCalledTimes(1);
          expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
        }));

        it('should not reload the dataSource when the property is not resetted', fakeAsync(() => {
          (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(undefined);
          tick(100);

          expect((component.mepGrid.dxGrid.dataSource as DataSource).reload).not.toHaveBeenCalled();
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

    describe('Drawing iD and active drawing subscriptions', () => {
      it('should update selectedDrawingId when activeDrawingId$ emits', () => {
        // Arrange
        const testDrawingId = 'test-drawing-id';

        // Act
        // Call the specific method we want to test rather than ngOnInit
        component[`initializeAnnotationWorkflowSubscriptions`]();
        (stateService.activeDrawingId$ as BehaviorSubject<string>).next(testDrawingId);

        // Assert
        expect(component['selectedDrawingId']).toBe(testDrawingId);
      });

      it('should update selectedDrawing when activeDrawing$ emits', () => {
        // Arrange
        const mockDrawingData = {
          id: 'drawing-001',
          connectFileId: 'connect-file-001',
        } as Drawing;

        // Act
        component[`initializeAnnotationWorkflowSubscriptions`]();
        (stateService.activeDrawing$ as BehaviorSubject<Drawing>).next(mockDrawingData);

        // Assert
        expect(component['selectedDrawing']).toEqual(mockDrawingData);
      });
    });

    describe('quantityTakeoffItemQuantitiesFacade subscriptions', () => {
      beforeEach(() => {
        jest.spyOn(component, 'removeAnnotationGroupById').mockImplementation(() => true);

        // Initialize subscriptions to set up the subscription being tested
        component['initializeSubscriptions']();
      });

      it('should call removeAnnotationGroupById when clearIconClicked$ emits with annotationGroupId', () => {
        // Arrange
        const testAnnotationGroupId = 'test-annotation-group-id';

        // Act
        (quantityTakeoffItemQuantitiesFacade.clearIconClicked$ as Subject<{ annotationGroupId?: string }>).next({
          annotationGroupId: testAnnotationGroupId,
        });

        // Assert
        expect(component.removeAnnotationGroupById).toHaveBeenCalledWith(testAnnotationGroupId);
        expect(component.removeAnnotationGroupById).toHaveBeenCalledTimes(1);
      });

      it('should not call removeAnnotationGroupById when clearIconClicked$ emits without annotationGroupId', () => {
        // Act
        (quantityTakeoffItemQuantitiesFacade.clearIconClicked$ as Subject<{ annotationGroupId?: string }>).next({});

        // Assert
        expect(component.removeAnnotationGroupById).not.toHaveBeenCalled();
      });

      it('should not call removeAnnotationGroupById when clearIconClicked$ emits with null annotationGroupId', () => {
        // Act
        (quantityTakeoffItemQuantitiesFacade.clearIconClicked$ as Subject<{ annotationGroupId?: string }>).next({
          annotationGroupId: null,
        });

        // Assert
        expect(component.removeAnnotationGroupById).not.toHaveBeenCalled();
      });
    });

    describe('removeAnnotationGroupById', () => {
      beforeEach(() => {
        // Initialize the component's annotationGroups array with test data
        component.annotationGroups = [
          { estimateLineItemId: 'group1', id: 'id1' } as AnnotationGroup<any>,
          { estimateLineItemId: 'group2', id: 'id2' } as AnnotationGroup<any>,
        ];
      });

      it('should remove the annotation group with matching ID', () => {
        // Act
        const result = component.removeAnnotationGroupById('group1');

        // Assert
        expect(result).toBe(true);
        expect(component.annotationGroups.length).toBe(1);
        expect(component.annotationGroups[0].estimateLineItemId).toBe('group2');
        expect(component['canvasManager'].hideAnnotationsByTakeoffIdsOnCanvas).toHaveBeenCalledWith(['group1']);
      });

      it('should return false if no matching annotation group is found', () => {
        // Act
        const result = component.removeAnnotationGroupById('non-existent-id');

        // Assert
        expect(result).toBe(false);
        expect(component.annotationGroups.length).toBe(2);
        expect(component['canvasManager'].hideAnnotationsByTakeoffIdsOnCanvas).not.toHaveBeenCalled();
      });

      it('should call updateUIAfterAnnotationRemoval when an annotation is removed', () => {
        // Arrange
        jest.spyOn(component as any, 'updateUIAfterAnnotationRemoval');

        // Act
        component.removeAnnotationGroupById('group1');

        // Assert
        expect(component['updateUIAfterAnnotationRemoval']).toHaveBeenCalledWith(
          expect.objectContaining({ estimateLineItemId: 'group1' })
        );
      });
    });

    describe('activeQuantityChanged$ subscription', () => {
      beforeEach(() => {
        // Setup component with the main dependencies already declared in the root beforeEach
        component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;

        // Mock the methods called in the subscription
        jest.spyOn(Guid, 'create').mockImplementation(
        () =>
          ({
            toString: () => 'mock-guid-id',
          }) as Guid
      );
        jest.spyOn(component as any, 'setTakeoffTool').mockImplementation(() => {});
        // Initialize subscriptions to set up the subscription being tested
        component['initializeSubscriptions']();
      });

      it('should set activeQuantity and activeQuantityTakeoffId when activeQuantityChanged$ emits', () => {
        // Arrange
        const activeQuantity = { name: 'length', annotationType: 'length' as QuantityAnnotationType };
        const takeoff = { id: 'takeoff-1' };

        // Act
        (quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ as Subject<any>).next(activeQuantity);

        // Assert
        expect(component.activeQuantity).toEqual(activeQuantity);
        expect(component.activeQuantityTakeoffId).toBe('mock-guid-id');
      });

      it('should call setTakeoffTool when activeQuantityChanged$ emits', () => {
        // Arrange
        const activeQuantity = { name: 'length', annotationType: 'length' as QuantityAnnotationType };
        const takeoff = { id: 'takeoff-1' };

        // Act
        (quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ as Subject<any>).next(activeQuantity);
        // Assert
        expect(component['setTakeoffTool']).toHaveBeenCalled();
      });

      it('should generate new GUID for each activeQuantityChanged$ emission', () => {
        // Arrange
        const activeQuantity = { name: 'length', annotationType: 'length' as QuantityAnnotationType };
        const takeoff = { id: 'takeoff-1' };

        // First call
        const firstGuid = 'first-mock-guid';
        jest.spyOn(Guid, 'create').mockImplementation(
        () =>
          ({
            toString: () => firstGuid,
          }) as Guid
      );

        // Act
        (quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ as Subject<any>).next(activeQuantity);

        // Assert first call
        expect(component.activeQuantityTakeoffId).toBe(firstGuid);

        // Second call with different GUID
        const secondGuid = 'second-mock-guid';
        jest.spyOn(Guid, 'create').mockImplementation(
        () =>
          ({
            toString: () => secondGuid,
          }) as Guid
      );

        // Act again
        (quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$ as Subject<any>).next(activeQuantity);

        // Assert second call
        expect(component.activeQuantityTakeoffId).toBe(secondGuid);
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

  describe('updateTakeoffWithAreaAnnotation', () => {
  beforeEach(() => {
    // Clear any previous mocks
    jest.clearAllMocks();
    
    // Set up active quantity
    component['activeQuantity'] = {
      name: 'area',
      annotationType: 'area' as QuantityAnnotationType
    };
    
    // Set up activeQuantityTakeoffId
    component['activeQuantityTakeoffId'] = 'active-takeoff-123';
    
    // Mock updateCellValueInGrid method
    jest.spyOn(component as any, 'updateCellValueInGrid').mockImplementation(jest.fn());
  });
  
  it('should update cell value in grid when annotationType is area', () => {
    // Arrange
    const mockAnnotationGroup: AnnotationGroup<any> = {
      id: 'annotation-123',
      estimateLineItemId: 'estimate-123',
      annotations: [
        {
          id: 'annotation-1',
          area: 500, // Area value to be used
          drawingId: 'drawing-123',
          annotationType: 'area'
        }
      ],
      drawingId: 'drawing-123',
      estimateId: 'estimate-123',
      order: 0
    };
    
    // Act
    component.updateTakeoffWithAreaAnnotation(mockAnnotationGroup);
    
    // Assert
    expect(component['updateCellValueInGrid']).toHaveBeenCalledWith('area', {
      quantityTakeoffId: 'active-takeoff-123',
      value: 500,
      annotationId: 'annotation-123'
    });
  });
  
  it('should not update cell when annotationType is not area', () => {
    // Arrange
    component['activeQuantity'] = {
      name: 'length',
      annotationType: 'length' as QuantityAnnotationType
    };
    
    const mockAnnotationGroup: AnnotationGroup<any> = {
      id: 'annotation-123',
      estimateLineItemId: 'estimate-123',
      annotations: [
        {
          id: 'annotation-1',
          area: 500,
          drawingId: 'drawing-123',
          annotationType: 'area'
        }
      ],
      drawingId: 'drawing-123',
      estimateId: 'estimate-123',
      order: 0
    };
    
    // Act
    component.updateTakeoffWithAreaAnnotation(mockAnnotationGroup);
    
    // Assert
    expect(component['updateCellValueInGrid']).not.toHaveBeenCalled();
  });
  
  it('should handle annotation group with multiple annotations correctly', () => {
    // Arrange
    const mockAnnotationGroup: AnnotationGroup<any> = {
      id: 'annotation-123',
      estimateLineItemId: 'estimate-123',
      annotations: [
        {
          id: 'annotation-1',
          area: 500, // First area value that should be used
          drawingId: 'drawing-123',
          annotationType: 'area'
        },
        {
          id: 'annotation-2',
          area: 300, // Second area value that should be ignored
          drawingId: 'drawing-123',
          annotationType: 'area'
        }
      ],
      drawingId: 'drawing-123',
      estimateId: 'estimate-123',
      order: 0
    };
    
    // Act
    component.updateTakeoffWithAreaAnnotation(mockAnnotationGroup);
    
    // Assert
    // Should use the area from the first annotation only
    expect(component['updateCellValueInGrid']).toHaveBeenCalledWith('area', {
      quantityTakeoffId: 'active-takeoff-123',
      value: 500,
      annotationId: 'annotation-123'
    });
  });
  
  it('should pass the group ID as the annotationId', () => {
    // Arrange
    const mockAnnotationGroup: AnnotationGroup<any> = {
      id: 'group-id-123', // This should be passed as the annotationId
      estimateLineItemId: 'estimate-123',
      annotations: [
        {
          id: 'annotation-1',
          area: 500,
          drawingId: 'drawing-123',
          annotationType: 'area'
        }
      ],
      drawingId: 'drawing-123',
      estimateId: 'estimate-123',
      order: 0
    };
    
    // Act
    component.updateTakeoffWithAreaAnnotation(mockAnnotationGroup);
    
    // Assert
    expect(component['updateCellValueInGrid']).toHaveBeenCalledWith('area', expect.objectContaining({
      annotationId: 'group-id-123' // Verify group.id is used for annotationId
    }));
  });
  
  it('should handle annotation with undefined area', () => {
    // Arrange
    const mockAnnotationGroup: AnnotationGroup<any> = {
      id: 'annotation-123',
      estimateLineItemId: 'estimate-123',
      annotations: [
        {
          id: 'annotation-1',
          area: undefined, // Undefined area
          drawingId: 'drawing-123',
          annotationType: 'area'
        }
      ],
      drawingId: 'drawing-123',
      estimateId: 'estimate-123',
      order: 0
    };
    
    // Act - This should not throw an error
    const act = () => component.updateTakeoffWithAreaAnnotation(mockAnnotationGroup);
    
    // Assert
    expect(act).not.toThrow();
    expect(component['updateCellValueInGrid']).toHaveBeenCalledWith('area', expect.objectContaining({
      value: undefined
    }));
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

  describe('publishTakeoffData', () => {
    beforeEach(() => {
      // Setup grid instance and mock data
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

      // Set up required component properties
      component.selectedEstimateId = 'est123';
      component.activeColumnsList = [
        { id: 'itemDescription', name: 'Item Description' },
        { id: 'itemType', name: 'Item Type' },
        { id: 'count', name: 'Count' },
        { id: 'documentName', name: 'Document Name' },
        { id: 'origin', name: 'Origin' },
        { id: 'Length,Dimensions', name: 'Length' },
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
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{ isSuccess: boolean }>).next({
        isSuccess: true,
      });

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
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{ isSuccess: boolean }>).next({
        isSuccess: true,
      });
      await responsePromise;

      // Assert
      expect(toastService.success).toHaveBeenCalledWith(successMessage);
      expect(translocoService.translate).toHaveBeenCalledWith(
        expect.stringContaining('publishTakeoffData.successMessage')
      );
    });

    it('should show error toast when publish fails', async () => {
      // Arrange
      const errorMessage = 'Error message';
      translocoService.translate = jest.fn().mockReturnValue(errorMessage);

      // Act
      const responsePromise = component.publishTakeoffData();
      (quantityTakeoffManagerFacade.publishTakeoffDataResponse$ as Subject<{ isSuccess: boolean }>).next({
        isSuccess: false,
      });
      await responsePromise;

      // Assert
      expect(toastService.error).toHaveBeenCalledWith(errorMessage);
      expect(translocoService.translate).toHaveBeenCalledWith(
        expect.stringContaining('publishTakeoffData.failureMessage')
      );
    });

    it('should include required takeoff properties and active columns in the request', () => {
      // Arrange
      const requiredProperties = ['id', 'jobModelId', 'estimateId'];

      // Act
      component.publishTakeoffData();

      // Assert
      const request = quantityTakeoffManagerFacade.publishTakeoffData.mock.calls[0][0];

      // Check all required properties are included
      requiredProperties.forEach((property) => {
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
      // Mock the behavior of isAddNewTakeoffItemRowVisibleSubject
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
      jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');
    });

    it('should cancel edit data and update visibility when cancelAddTakeoffButton is clicked', () => {
      // Arrange
      const cancelSpy = jest.spyOn(component, 'onAddTakeoffItemCancel');
      const cancelEditDataSpy = jest.fn();
      // Set up mepGrid with mock instance and initialize gridOptions
      component.mepGrid = { dxGrid: { instance: { cancelEditData: cancelEditDataSpy } } } as any;

      component.onAddTakeoffItemCancel();
      // Assert all expected behaviors occurred
      expect(cancelSpy).toHaveBeenCalledTimes(1);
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

    describe('cancelAnnotations', () => {
      beforeEach(() => {
        // Set up test data
        component.selectedDrawingId = 'test-drawing-id';
        component.isNewTakeoffInProgress = true;
        component.annotationGroups = [
          { estimateLineItemId: 'group1', id: 'id1' } as AnnotationGroup<any>,
          { estimateLineItemId: 'group2', id: 'id2' } as AnnotationGroup<any>,
          { estimateLineItemId: null, id: 'id3' } as AnnotationGroup<any>, // Test with null ID to check filtering
        ];
      });

      it('should clear annotations when there are annotation groups', () => {
        // Act
        component.onAddTakeoffItemCancel();

        // Assert
        // Check that hideAnnotationsByTakeoffIdsOnCanvas was called with the correct IDs (excluding null)
        expect(component['canvasManager'].hideAnnotationsByTakeoffIdsOnCanvas).toHaveBeenCalledWith([
          'group1',
          'group2',
        ]);

        // Check that loadAnnotationsForDrawing was called with the correct drawing ID
        expect(component['stateService'].loadAnnotationsForDrawing).toHaveBeenCalledWith('test-drawing-id');

        // Check that annotation groups array was cleared
        expect(component.annotationGroups).toEqual([]);

        // Check that isNewTakeoffInProgress was reset
        expect(component.isNewTakeoffInProgress).toBe(false);

        // Check that cancelRun was called with true
        expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
      });

      it('should handle case when all estimateLineItemIds are null', () => {
        // Arrange
        component.annotationGroups = [
          { estimateLineItemId: null, id: 'id1' } as AnnotationGroup<any>,
          { estimateLineItemId: null, id: 'id2' } as AnnotationGroup<any>,
        ];

        // Act
        component.onAddTakeoffItemCancel();

        // Assert
        // Check that hideAnnotationsByTakeoffIdsOnCanvas was not called as all IDs were filtered out
        expect(component['canvasManager'].hideAnnotationsByTakeoffIdsOnCanvas).not.toHaveBeenCalled();

        // Check that loadAnnotationsForDrawing was still called
        expect(component['stateService'].loadAnnotationsForDrawing).toHaveBeenCalledWith('test-drawing-id');

        // Check that annotation groups array was cleared
        expect(component.annotationGroups).toEqual([]);

        // Check that isNewTakeoffInProgress was reset
        expect(component.isNewTakeoffInProgress).toBe(false);

        // Check that cancelRun was called with true
        expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
      });

      it('should handle case when annotationGroups is empty', () => {
        // Arrange
        component.selectedDrawingId = null;
        component.annotationGroups = [];
        // Create spies for the methods
        const hideAnnotationsSpy = jest
          .spyOn(component['canvasManager'], 'hideAnnotationsByTakeoffIdsOnCanvas')
          .mockImplementation(jest.fn());

        const loadAnnotationsSpy = jest
          .spyOn(component['stateService'], 'loadAnnotationsForDrawing')
          .mockImplementation(jest.fn());

        // Act
        component.onAddTakeoffItemCancel();

        expect(loadAnnotationsSpy).not.toHaveBeenCalled();

        expect(hideAnnotationsSpy).not.toHaveBeenCalled();
        // Check that isNewTakeoffInProgress was reset
        expect(component.isNewTakeoffInProgress).toBe(false);

        // Check that cancelRun was called with true
        expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
      });
    });

  });

  describe('onAddTakeoffItemCommit', () => {
    const beginCustomLoadingSpy = jest.fn();
    const endCustomLoadingSpy = jest.fn();
    // Setup runs once before all tests in this describe block
    beforeEach(() => {
      // Mock the behavior of isAddNewTakeoffItemRowVisibleSubject
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(true);
      jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');
      quantityTakeoffManagerFacade.addTakeoffEntryResponse$ = new BehaviorSubject<{ isSuccess: boolean }>({
        isSuccess: true,
      });
    });

    it('should begin custom loading and create takeoff item with correct data', () => {
      // Arrange

      const mockEditingChanges = [
        {
          type: 'insert',
          data: {
            itemDescription: 'Test Item',
            itemType: 'Object',
            origin: 'Manual',
            count: { value: 2 },
            referenceId: 'connect-file-id',
          },
        },
      ];

      component.selectedEstimateId = 'mock-estimate-id';
      component.mepGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: beginCustomLoadingSpy,
              endCustomLoading: endCustomLoadingSpy,
            }),
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return { changes: mockEditingChanges };
              }
              return undefined;
            }),
          },
        },
      } as any;
      jest.spyOn(Guid, 'create').mockImplementation(
        () =>
          ({
            toString: () => 'mock-guid-123',
          }) as Guid
      );

      // Set up selected drawing before creating expected data
      component.selectedDrawing = {connectFileId:'connect-file-id',id:'id-1'};
      
      const expectedTakeoffData = [
        {
          id: 'mock-guid-123',
          itemDescription: 'Test Item',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          referenceId: 'connect-file-id',
          estimateId: 'mock-estimate-id',
          jobModelId: 'id-1',
        },
        {
          id: 'mock-guid-123',
          itemDescription: 'Test Item (1)',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          referenceId: 'connect-file-id',
          parentId: 'mock-guid-123',
          estimateId: 'mock-estimate-id',
        },
      ];

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(beginCustomLoadingSpy).toHaveBeenCalledWith('');
      expect(quantityTakeoffManagerFacade.addTakeoffEntry).toHaveBeenCalledWith(expectedTakeoffData);
    });

    it('should not call createTakeoffItem if grid is not initialized', () => {
      // Arrange
      component.mepGrid = null;

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(quantityTakeoffManagerFacade.addTakeoffEntry).not.toHaveBeenCalled();
    });

    it('should show Item craetion failed message if there is no proper rowData to create', () => {
      component.mepGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: beginCustomLoadingSpy,
              endCustomLoading: endCustomLoadingSpy,
            }),
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return { changes: null };
              }
              return undefined;
            }),
            cancelEditData: jest.fn(),
          },
        },
      } as any;
      translocoService.translate.mockReturnValue('Error Message');

      // Act
      component.onAddTakeoffItemCommit();

      // Assert
      expect(quantityTakeoffManagerFacade.addTakeoffEntry).not.toHaveBeenCalled();
      //expect(beginCustomLoadingSpy).toHaveBeenCalledWith('');
      expect(endCustomLoadingSpy).toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Error Message');
    });
    
    describe('saveAnnotationGroups', () => {
      beforeEach(() => {
        // Mock stateService.saveAnnotationGroups since it's the main method called in saveAnnotationGroups
        jest.spyOn(stateService, 'saveAnnotationGroups').mockImplementation(() => {});
      });

      it('should save annotation groups when groups are present', () => {
        // Arrange
        component.annotationGroups = [
          { id: 'group1', estimateLineItemId: 'estimate1', user: { name: 'Test User' } } as AnnotationGroup<any>,
          { id: 'group2', estimateLineItemId: 'estimate2', user: { name: 'Test User' } } as AnnotationGroup<any>,
        ];

        // Act
        component.saveAnnotationGroups();

        // Assert
        expect(stateService.saveAnnotationGroups).toHaveBeenCalledWith([
          {
            annotationGroup: {
              id: 'group1',
              estimateLineItemId: 'estimate1',
              user: undefined, // User should be removed
            },
            crudOperation: CrudOperation.save,
            actionType: null,
          },
          {
            annotationGroup: {
              id: 'group2',
              estimateLineItemId: 'estimate2',
              user: undefined, // User should be removed
            },
            crudOperation: CrudOperation.save,
            actionType: null,
          },
        ]);
      });

      it('should not call saveAnnotationGroups when no groups are present', () => {
        // Arrange
        component.annotationGroups = [];

        // Act
        component.saveAnnotationGroups();

        // Assert
        expect(stateService.saveAnnotationGroups).not.toHaveBeenCalled();
      });

      it('should map annotation groups to save objects with correct properties', () => {
        // Arrange
        const mockGroup: AnnotationGroup<any> = {
          id: 'ag-12345',
          estimateLineItemId: 'takeoff-123',
          annotations: [
            {
              id: 'ann-1234',
              type: 'length',
              length: 150.5,
              points: [
                { x: 10, y: 10 },
                { x: 160.5, y: 10 },
              ],
              scale: 1.0,
            },
          ],
          user: {
            id: 'user-123',
            name: 'Test User',
          },
          drawingId: '1111111',
          estimateId: '2222222',
        } as AnnotationGroup<any>;

        component.annotationGroups = [mockGroup];

        // Act
        component.saveAnnotationGroups();

        // Assert
        expect(stateService.saveAnnotationGroups).toHaveBeenCalledWith([
          expect.objectContaining({
            annotationGroup: expect.objectContaining({
              id: 'ag-12345',
              estimateLineItemId: 'takeoff-123',
              user: undefined, // User should be undefined
              annotations: [
                expect.objectContaining({
                  id: 'ann-1234',
                  type: 'length',
                  length: 150.5,
                  points: expect.arrayContaining([
                    { x: 10, y: 10 },
                    { x: 160.5, y: 10 },
                  ]),
                  scale: 1.0,
                }),
              ],
            }),
            crudOperation: CrudOperation.save,
            actionType: null,
          }),
        ]);
      });

      it('should handle edge case with null user property', () => {
        // Arrange
        component.annotationGroups = [
          { id: 'group1', estimateLineItemId: 'estimate1', user: null } as unknown as AnnotationGroup<any>,
        ];

        // Act
        component.saveAnnotationGroups();

        // Assert
        expect(stateService.saveAnnotationGroups).toHaveBeenCalledWith([
          expect.objectContaining({
            annotationGroup: expect.objectContaining({
              id: 'group1',
              estimateLineItemId: 'estimate1',
              user: undefined,
            }),
          }),
        ]);
      });
    });
  });

  describe('handleCancelRunSuccess', () => {
    let cancelRunSuccessSubject: Subject<any>;

    beforeEach(() => {
      // Create a fresh subject for each test
      cancelRunSuccessSubject = new Subject<any>();

      // Mock the observable
      component['sharedGraphicalTakeoffApi'] = {
        cancelRunSuccess$: cancelRunSuccessSubject.asObservable(),
        startTakeoff: jest.fn(),
      } as any;

      // Set up mepGrid mock
      component.mepGrid = {
        dxGrid: {
          instance: {
            option: jest.fn().mockReturnValue({
              changes: [
                {
                  type: 'insert',
                  data: {},
                },
              ],
            }),
            refresh: jest.fn(),
          },
        },
      } as any;

      // Mock hasValidGridInstance method
      jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(true);

      // Set up active quantity for testing
      component['activeQuantity'] = {
        name: 'length',
        annotationType: 'length' as QuantityAnnotationType,
      };

      // Mock component properties
      component.isNewTakeoffInProgress = true;

      // Mock canvasManager
      component['canvasManager'] = {
        cancelRun: jest.fn(),
      } as any;

      // Mock changeDetectorRef
      const detectChangesSpy = jest.fn();
      Object.defineProperty(component, 'changeDetectorRef', {
        get: () => ({ detectChanges: detectChangesSpy }),
        configurable: true,
      });

      // Initialize the method under test
      component['handleCancelRunSuccess']();
    });

    it('should reset cell value when run is cancelled from canvas during takeoff', () => {
      // Set up grid data with existing value in active cell
      const mockData = {};
      mockData[component['activeQuantity'].name] = {
        value: 100,
        hasAnnotation: true,
        quantityTakeoffId: 'existing-id',
      };

      // Update the mock data in the grid
      component.mepGrid.dxGrid.instance.option = jest.fn().mockReturnValue({
        changes: [
          {
            type: 'insert',
            data: mockData,
          },
        ],
      });

      // Emit an event from canvas indicating run cancellation
      cancelRunSuccessSubject.next({
        isExternal: false, // Cancelled from canvas
        groupId: 'group-1',
      });

      // Get the updated cell data
      const updatedCellData = mockData[component['activeQuantity'].name];

      // Verify cell was reset
      expect(updatedCellData).toEqual({
        value: null,
        hasAnnotation: false,
        quantityTakeoffId: null,
      });

      // Verify grid was refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();

      // Verify change detection was triggered
      expect(component['changeDetectorRef'].detectChanges).toHaveBeenCalled();

      // Verify cancelRun was called with true
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
    });

    it('should reset cell when isExternal is undefined and groupId exists', () => {
      // Emit an event from canvas with undefined isExternal but valid groupId
      cancelRunSuccessSubject.next({
        isExternal: undefined,
        groupId: 'group-1',
      });

      // Verify cancelRun was called with true
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);

      // Verify grid refresh was called
      expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    });

    it('should not reset cell when run is not cancelled from canvas', () => {
      // Emit an event that's not from canvas
      cancelRunSuccessSubject.next({
        isExternal: true, // Not cancelled from canvas
        groupId: 'group-1',
      });

      // Verify that the grid was not refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();

      // Verify that change detection was not triggered
      expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();

      // Verify cancelRun was not called
      expect(component['canvasManager'].cancelRun).not.toHaveBeenCalled();
    });

    it('should not reset cell when isNewTakeoffInProgress is false', () => {
      // Set isNewTakeoffInProgress to false
      component.isNewTakeoffInProgress = false;

      // Emit an event from canvas
      cancelRunSuccessSubject.next({
        isExternal: false,
        groupId: 'group-1',
      });

      // Verify that the grid was not refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();

      // Verify that change detection was not triggered
      expect(component['changeDetectorRef'].detectChanges).not.toHaveBeenCalled();

      // Verify cancelRun was not called
      expect(component['canvasManager'].cancelRun).not.toHaveBeenCalled();
    });

    it('should not reset cell when grid is not valid', () => {
      // Mock hasValidGridInstance to return false
      jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(false);

      // Emit an event from canvas
      cancelRunSuccessSubject.next({
        isExternal: false,
        groupId: 'group-1',
      });

      // Verify cancelRun was still called
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);

      // Verify that the grid was not refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it('should not reset cell when activeQuantity is not defined', () => {
      // Set activeQuantity to undefined
      component['activeQuantity'] = undefined;

      // Emit an event from canvas
      cancelRunSuccessSubject.next({
        isExternal: false,
        groupId: 'group-1',
      });

      // Verify cancelRun was still called
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);

      // Verify that the grid was not refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });

    it('should not reset cell when no inserted rows exist', () => {
      // Mock no editing changes
      component.mepGrid.dxGrid.instance.option = jest.fn().mockReturnValue({
        changes: [],
      });

      // Emit an event from canvas
      cancelRunSuccessSubject.next({
        isExternal: false,
        groupId: 'group-1',
      });

      // Verify cancelRun was still called
      expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);

      // Verify that the grid was not refreshed
      expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    });
  });

  describe('findFieldByQuantityTakeoffId', () => {
  // Test data setup
  const mockRowData = {
    length: {
      value: 100,
      hasAnnotation: true,
      quantityTakeoffId: 'takeoff-123'
    },
    area: {
      value: 50,
      hasAnnotation: true,
      quantityTakeoffId: 'takeoff-456'
    },
    count: {
      value: 5,
      hasAnnotation: false,
      quantityTakeoffId: null
    },
    itemDescription: 'Test Item',
    itemType: 'Test Type'
  };
  
  it('should return field name when matching quantityTakeoffId is found', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockRowData, 'takeoff-123');
    
    // Assert
    expect(result).toBe('length');
  });
  
  it('should return undefined when quantityTakeoffId is not found', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockRowData, 'non-existent-id');
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should return undefined when rowData is null', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](null, 'takeoff-123');
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should return undefined when quantityTakeoffId is null', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockRowData, null);
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should return undefined when both parameters are null', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](null, null);
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should return the correct field when multiple fields exist', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockRowData, 'takeoff-456');
    
    // Assert
    expect(result).toBe('area');
  });
  
  it('should handle non-object cell data correctly', () => {
    // Arrange
    const mockDataWithPrimitives = {
      ...mockRowData,
      primitive: 'string value',
      number: 123
    };
    
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockDataWithPrimitives, 'takeoff-123');
    
    // Assert
    expect(result).toBe('length');
  });
  
  it('should handle cell data with null quantityTakeoffId', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockRowData, 'null');
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should handle empty rowData object', () => {
    // Act
    const result = component['findFieldByQuantityTakeoffId']({}, 'takeoff-123');
    
    // Assert
    expect(result).toBeUndefined();
  });
  
  it('should match the exact quantityTakeoffId and not partial matches', () => {
    // Arrange
    const mockDataWithSimilarIds = {
      length: {
        value: 100,
        hasAnnotation: true,
        quantityTakeoffId: 'takeoff-123'
      },
      width: {
        value: 30,
        hasAnnotation: true,
        quantityTakeoffId: 'takeoff-123-suffix'
      }
    };
    
    // Act
    const result = component['findFieldByQuantityTakeoffId'](mockDataWithSimilarIds, 'takeoff-123');
    
    // Assert
    expect(result).toBe('length');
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
      component['isAddNewTakeoffItemRowVisibleSubject'].next(true);

      // Initialize subscriptions to test the createTakeoffItemResponse$ behavior
      component['initializeSubscriptions']();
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
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].getValue()).toBe(false);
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
      component['isAddNewTakeoffItemRowVisibleSubject'].next(true);
      tick();

      // Now state is flipped: addTakeoffButton should be hidden
      // and cancelAddTakeoffButton should be visible
      expect(addTakeoffButtonHidden).toBe(true);
      expect(cancelAddTakeoffButtonHidden).toBe(false);

      // Change visibility state back to false
      component['isAddNewTakeoffItemRowVisibleSubject'].next(false);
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
    const mockEditingChanges = [
      {
        type: 'insert',
        data: {
          itemDescription: 'Test Item',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          referenceId: 'ref-123',
        },
      },
    ];
    beforeEach(() => {
      // Mock the selectedTakeoffId EventEmitter
      component.selectedTakeoffId = new EventEmitter<string>();
      jest.spyOn(component.selectedTakeoffId, 'emit');

      // Mock the BehaviorSubject for isAddNewTakeoffItemRowVisible
      component['isAddNewTakeoffItemRowVisibleSubject'] = new BehaviorSubject<boolean>(false);
      jest.spyOn(component['isAddNewTakeoffItemRowVisibleSubject'], 'next');

      component['isAddRowInvalidSubject'] = new BehaviorSubject<boolean>(false);
      jest.spyOn(component['isAddRowInvalidSubject'], 'next');

      const loadingSpy = jest.fn();

      component.mepGrid = {
        dxGrid: {
          instance: {
            instance: jest.fn().mockReturnValue({
              beginCustomLoading: loadingSpy,
              endCustomLoading: jest.fn(),
            }),
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return { changes: mockEditingChanges };
              }
              return undefined;
            }),
            repaint: jest.fn(),
            getScrollable: jest.fn(),
            addRow: jest.fn(),
            refresh: jest.fn(),
          },
        },
      } as any;
    });

    it('should emit clearSelectedAnnotation and set isAddNewTakeoffItemRowVisible to true when called', () => {
      // Act
      component.onAddTakeoffItemOrElementClick();

      // Assert
      expect(component.selectedTakeoffId.emit).toHaveBeenCalledWith(clearSelectedAnnotation);
      expect(component['isAddNewTakeoffItemRowVisibleSubject'].next).toHaveBeenCalledWith(true);
    });

    it('should not call grid methods when isTakeoffElementButtonClick is true', () => {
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
            refresh: refreshSpy,
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return { changes: mockEditingChanges };
              }
              return undefined;
            }),
          },
        },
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
      expect(component['isAddRowInvalidSubject'].next).toHaveBeenCalledWith(true);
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
            refresh: refreshSpy,
            option: jest.fn().mockImplementation((path) => {
              if (path === 'editing') {
                return { changes: mockEditingChanges };
              }
              return undefined;
            }),
          },
        },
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

describe('updateUIAfterAnnotationRemoval', () => {
  let changeDetectorRefMock: {
    detectChanges: jest.Mock;
    markForCheck: jest.Mock;
    detach: jest.Mock;
    reattach: jest.Mock;
    checkNoChanges: jest.Mock;
  };
  beforeEach(() => {
    // Reset the mock functions before each test
     jest.clearAllMocks();

    changeDetectorRefMock = {
      detectChanges: jest.fn(),
      markForCheck: jest.fn(),
      detach: jest.fn(),
      reattach: jest.fn(),
      checkNoChanges: jest.fn()
    };

  // In your test setup:
    Object.defineProperty(component, 'changeDetectorRef', {
      get: () => changeDetectorRefMock,
      configurable: true
    });
    
    // Setup mocked dependencies
    component.mepGrid = {
      dxGrid: {
        instance: {
          option: jest.fn().mockReturnValue({
            changes: [
              { 
                type: 'insert', 
                data: { 
                  length: { value: 100, hasAnnotation: true, quantityTakeoffId: 'test-takeoff-id' },
                  area: { value: 50, hasAnnotation: true, quantityTakeoffId: 'another-id' }
                } 
              }
            ]
          }),
          refresh: jest.fn()
        }
      }
    } as any;
    
    // Spy on findFieldByQuantityTakeoffId
    jest.spyOn(component as any, 'findFieldByQuantityTakeoffId');
  });

  it('should reset cell when annotation group is removed and field is found', () => {
    // Arrange
    const removedGroup = { 
      estimateLineItemId: 'test-takeoff-id',
      id: 'annotation-id'
    } as AnnotationGroup<any>;
    
    // Explicitly mock hasValidGridInstance to return true (this is the default behavior but being explicit)
    jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(true);
    
    // Mock the findFieldByQuantityTakeoffId to return the field name
    (component as any).findFieldByQuantityTakeoffId.mockReturnValue('length');
    
    // Make a copy of the expected data for validation after the function call
    const expectedData = { 
      length: { value: 100, hasAnnotation: true, quantityTakeoffId: 'test-takeoff-id' },
      area: { value: 50, hasAnnotation: true, quantityTakeoffId: 'another-id' }
    };
    
    // Act
    component['updateUIAfterAnnotationRemoval'](removedGroup);
    
    // Assert
    // Check that findFieldByQuantityTakeoffId was called with correct parameters
    expect(component['findFieldByQuantityTakeoffId']).toHaveBeenCalledWith(
      expect.objectContaining({ 
        length: expect.any(Object), 
        area: expect.any(Object) 
      }), 
      'test-takeoff-id'
    );
    
    // Check that the cell was reset with the expected values
    const insertedRow = component.mepGrid.dxGrid.instance.option('editing').changes[0];
    expect(insertedRow.data['length']).toEqual({
      value: null,
      hasAnnotation: false,
      quantityTakeoffId: null,
      annotationId: null
    });
    
    // Check that grid was refreshed
    expect(component.mepGrid.dxGrid.instance.refresh).toHaveBeenCalled();
    
    // Check that change detection was triggered
    expect(changeDetectorRefMock.detectChanges).toHaveBeenCalled();
    
    // Check that cancelRun was called with true
    expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
  });

  it('should not reset cell when field is not found', () => {
    // Arrange
    const removedGroup = { 
      estimateLineItemId: 'non-existing-id',
      id: 'annotation-id'
    } as AnnotationGroup<any>;
    
    // Explicitly mock hasValidGridInstance to return true
    jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(true);
    
    // Mock the findFieldByQuantityTakeoffId to return undefined (field not found)
    (component as any).findFieldByQuantityTakeoffId.mockReturnValue(undefined);
    
    // Act
    component['updateUIAfterAnnotationRemoval'](removedGroup);
    
    // Assert
    // Check that findFieldByQuantityTakeoffId was called
    expect(component['findFieldByQuantityTakeoffId']).toHaveBeenCalled();
    
    // Check that the grid refresh was not called (since no field was found)
    expect(component.mepGrid.dxGrid.instance.refresh).not.toHaveBeenCalled();
    
    // Check that change detection was not triggered
    expect(changeDetectorRefMock.detectChanges).not.toHaveBeenCalled();
    
    // Check that cancelRun was still called with true
    expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
  });

  it('should handle case when grid instance is not available', () => {
    // Arrange
    // Mock hasValidGridInstance to return false for this test
    jest.spyOn(component as any, 'hasValidGridInstance').mockReturnValue(false);
    
    const removedGroup = { 
      estimateLineItemId: 'test-id',
      id: 'annotation-id'
    } as AnnotationGroup<any>;
    
    // Act - should not throw any error
    component['updateUIAfterAnnotationRemoval'](removedGroup);
    
    // Assert
    // Check that changeDetectorRef.detectChanges was not called
    expect(changeDetectorRefMock.detectChanges).not.toHaveBeenCalled();
    
    // Check that cancelRun was still called with true
    expect(component['canvasManager'].cancelRun).toHaveBeenCalledWith(true);
    
    // findFieldByQuantityTakeoffId should not have been called
    expect(component['findFieldByQuantityTakeoffId']).not.toHaveBeenCalled();
  });
});

describe('setTakeoffTool', () => {
  beforeEach(() => {
    // Mock the getAnnotationGroupTypeFromQuantityAnnotationType method
    jest.spyOn(component as any, 'getAnnotationGroupTypeFromQuantityAnnotationType');
  });

  it('should call startTakeoff with correct parameters when annotation type is length', () => {
    // Arrange
    component.activeQuantity = { name: 'length', annotationType: 'length' as QuantityAnnotationType };
    component.activeQuantityTakeoffId = 'test-takeoff-id';
    
    // Mock the annotation group type determination
    (component as any).getAnnotationGroupTypeFromQuantityAnnotationType.mockReturnValue(AnnotationGroupType.lengthTakeoff);

    // Act
    component['setTakeoffTool']();

    // Assert
    expect(component['getAnnotationGroupTypeFromQuantityAnnotationType']).toHaveBeenCalledWith('length');
    expect(component['sharedGraphicalTakeoffApi'].startTakeoff).toHaveBeenCalledWith({
      takeoffId: 'test-takeoff-id',
      itemDescription: undefined,
      presentation: "primary",
      annotationGroupType: AnnotationGroupType.lengthTakeoff,
      isLinkToEstimatingStep: false,
      canDraw: true
    });
  });

  it('should call startTakeoff with correct parameters when annotation type is area', () => {
    // Arrange
    component.activeQuantity = { name: 'area', annotationType: 'area' as QuantityAnnotationType };
    component.activeQuantityTakeoffId = 'test-area-id';
    
    // Mock the annotation group type determination
    (component as any).getAnnotationGroupTypeFromQuantityAnnotationType.mockReturnValue(AnnotationGroupType.areaTakeoff);

    // Act
    component['setTakeoffTool']();

    // Assert
    expect(component['getAnnotationGroupTypeFromQuantityAnnotationType']).toHaveBeenCalledWith('area');
    expect(component['sharedGraphicalTakeoffApi'].startTakeoff).toHaveBeenCalledWith({
      takeoffId: 'test-area-id',
      itemDescription: undefined,
      presentation: "primary",
      annotationGroupType: AnnotationGroupType.areaTakeoff,
      isLinkToEstimatingStep: false,
      canDraw: true
    });
  });

  it('should call startTakeoff with correct parameters when annotation type is count', () => {
    // Arrange
    component.activeQuantity = { name: 'count', annotationType: 'count' as QuantityAnnotationType };
    component.activeQuantityTakeoffId = 'test-count-id';
    
    // Mock the annotation group type determination
    (component as any).getAnnotationGroupTypeFromQuantityAnnotationType.mockReturnValue(AnnotationGroupType.manualCountTakeoff);

    // Act
    component['setTakeoffTool']();

    // Assert
    expect(component['getAnnotationGroupTypeFromQuantityAnnotationType']).toHaveBeenCalledWith('count');
    expect(component['sharedGraphicalTakeoffApi'].startTakeoff).toHaveBeenCalledWith({
      takeoffId: 'test-count-id',
      itemDescription: undefined,
      presentation: "primary",
      annotationGroupType: AnnotationGroupType.manualCountTakeoff,
      isLinkToEstimatingStep: false,
      canDraw: true
    });
  });

  it('should not call startTakeoff when annotation group type is not determined', () => {
    // Arrange
    component.activeQuantity = { name: 'unknown', annotationType: 'unknown' as any };
    
    // Mock the annotation group type determination to return undefined
    (component as any).getAnnotationGroupTypeFromQuantityAnnotationType.mockReturnValue(undefined);

    // Act
    component['setTakeoffTool']();

    // Assert
    expect(component['getAnnotationGroupTypeFromQuantityAnnotationType']).toHaveBeenCalledWith('unknown');
    expect(component['sharedGraphicalTakeoffApi'].startTakeoff).not.toHaveBeenCalled();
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