import { TakeoffItemGridComponent } from '../quantity-takeoff-item-grid.component';
import { TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffFacade,
  QuantityTakeoffService,
  ConnectFileItem,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { StateService } from '../../../application-services/state.service';
import { TakeoffItemGridConfig } from '../configuration/takeoff-item-grid-config';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject, of } from 'rxjs';
import { Guid } from 'guid-typescript';

// Mock Guid for predictable test results
jest.mock('guid-typescript', () => ({
  Guid: {
    create: jest.fn().mockReturnValue({ toString: () => 'mock-guid-123' }),
  },
}));

describe('TakeoffItemGridComponent - onAddTakeoffItemCommit', () => {
  let component: TakeoffItemGridComponent;
  let quantityTakeoffManagerFacade: jest.Mocked<Partial<QuantityTakeoffManagerFacade>>;

  beforeEach(async () => {
    const gridConfig = {
      initializeConfigurations: jest.fn(),
      getDataSourceConfiguration: jest.fn(),
      options: {},
      rowSelector: 'rowSelector',
    };
    
    const translocoService = { translate: jest.fn() };
    
    quantityTakeoffManagerFacade = {
      connectModelsDataProcessed$: new Subject<boolean>(),
      isTakeoffManagerLoaded$: new Subject<boolean>(),
      createTakeoffItem: jest.fn(),
      createTakeoffItemResponse$: new Subject<{ isSuccess: boolean }>(),
      setGridEdited: jest.fn(),
    };
    
    const stateService = {
      selectedView$: new Subject(),
    };
    
    const quantityTakeoffFacade = {
      quantityTakeoffCommitted$: new Subject(),
    };
    
    const modelsFacade = {
      models$: of([]),
    };
    
    const modelsApi = {
      updateModels: jest.fn(),
    };
    
    const toastService = {
      success: jest.fn(),
      error: jest.fn(),
    };
    
    const dialogService = {
      customDialog: jest.fn(),
    };
    
    const sessionStorage = {
      set: jest.fn(),
    };
    
    const mepGridViewsApiService = {
      setDefaultView: jest.fn(),
    };
    
    const estimatesApi = { 
      selectedEstimate$: of({ id: 'mock-estimate-id' }) 
    };
    
    const changeDetectorRef = { detectChanges: jest.fn() };
    
    const quantityTakeoffServiceMock = {
      getPsetDefinitions: jest.fn().mockReturnValue(of([])),
    };

    await TestBed.configureTestingModule({
      imports: [CommonModule],
      declarations: [TakeoffItemGridComponent, MockComponent(MEPGridComponent), MockDirective(MEPTemplateDirective)],
      providers: [
        { provide: StateService, useValue: stateService },
        { provide: QuantityTakeoffFacade, useValue: quantityTakeoffFacade },
        { provide: QuantityTakeoffManagerFacade, useValue: quantityTakeoffManagerFacade },
        { provide: MepToastService, useValue: toastService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MepDialogService, useValue: dialogService },
        { provide: SessionStorageService, useValue: sessionStorage },
        { provide: TranslocoService, useValue: translocoService },
        { provide: MepGridViewsApi, useValue: mepGridViewsApiService },
        { provide: ChangeDetectorRef, useValue: changeDetectorRef },
        { provide: TakeoffItemGridConfig, useValue: gridConfig },
        { provide: ModelsFacade, useValue: modelsFacade },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
        { provide: ModelsApi, useValue: modelsApi },
      ],
    }).compileComponents();

    component = TestBed.createComponent(TakeoffItemGridComponent).componentInstance;
    
    // Mock selected estimate ID
    component.selectedEstimateId = 'mock-estimate-id';
    
    // Setup spies
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should not call createTakeoffItem if MEPGrid is not available', () => {
    // Setup without MEPGrid
    component.mepGrid = undefined;
    
    // Execute
    component.onAddTakeoffItemCommit();
    
    // Assert
    expect(quantityTakeoffManagerFacade.createTakeoffItem).not.toHaveBeenCalled();
  });

  it('should begin custom loading and call createTakeoffItem with correct data', () => {
    // Mock grid instance
    const mockGridInstance = {
      beginCustomLoading: jest.fn(),
      option: jest.fn().mockReturnValue({
        changes: [
          {
            type: 'insert',
            data: {
              itemDescription: 'Test Item',
              // Add other necessary fields here
            }
          }
        ]
      })
    };
    
    // Setup MEPGrid
    component.mepGrid = {
      dxGrid: {
        instance: mockGridInstance
      }
    } as any;
    
    // Mock methods
    jest.spyOn(component, 'getNewTakeoffItemRowData').mockReturnValue({
      itemDescription: 'Test Item',
    });
    
    jest.spyOn(component, 'getTakeoffItemAndElementFromRowData').mockImplementation((rowData) => {
      return [
        {
          id: 'mock-guid-123',
          itemDescription: 'Test Item',
          estimateId: 'mock-estimate-id'
        } as ConnectFileItem,
        {
          id: 'mock-guid-123',
          parentId: 'mock-guid-123',
          itemDescription: 'Test Item (1)',
          estimateId: 'mock-estimate-id'
        } as ConnectFileItem
      ];
    });
    
    // Execute
    component.onAddTakeoffItemCommit();
    
    // Assert
    expect(mockGridInstance.beginCustomLoading).toHaveBeenCalledWith('');
    expect(component.getNewTakeoffItemRowData).toHaveBeenCalled();
    expect(component.getTakeoffItemAndElementFromRowData).toHaveBeenCalledWith({
      itemDescription: 'Test Item',
    });
    expect(quantityTakeoffManagerFacade.createTakeoffItem).toHaveBeenCalledWith([
      {
        id: 'mock-guid-123',
        itemDescription: 'Test Item',
        estimateId: 'mock-estimate-id'
      },
      {
        id: 'mock-guid-123',
        parentId: 'mock-guid-123',
        itemDescription: 'Test Item (1)',
        estimateId: 'mock-estimate-id'
      }
    ]);
  });

  it('should handle getNewTakeoffItemRowData properly', () => {
    // Mock grid instance
    const mockGridInstance = {
      option: jest.fn().mockReturnValue({
        changes: [
          {
            type: 'insert',
            data: {
              itemDescription: 'Test Item',
            }
          }
        ]
      })
    };
    
    // Setup MEPGrid
    component.mepGrid = {
      dxGrid: {
        instance: mockGridInstance
      }
    } as any;
    
    // Execute
    const result = component.getNewTakeoffItemRowData();
    
    // Assert
    expect(mockGridInstance.option).toHaveBeenCalledWith('editing');
    expect(result).toEqual({
      itemDescription: 'Test Item',
    });
  });

  it('should handle getNewTakeoffItemRowData when no insert data exists', () => {
    // Mock grid instance with no insert data
    const mockGridInstance = {
      option: jest.fn().mockReturnValue({
        changes: []
      })
    };
    
    // Setup MEPGrid
    component.mepGrid = {
      dxGrid: {
        instance: mockGridInstance
      }
    } as any;
    
    // Execute
    const result = component.getNewTakeoffItemRowData();
    
    // Assert
    expect(result).toBeNull();
  });

  it('should handle getTakeoffItemAndElementFromRowData correctly', () => {
    // Setup
    component.selectedEstimateId = 'test-estimate-id';
    const rowData = {
      itemDescription: 'Test Description',
      otherField: 'value'
    };
    
    // Execute
    const result = component.getTakeoffItemAndElementFromRowData(rowData);
    
    // Assert
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('mock-guid-123');
    expect(result[0].estimateId).toBe('test-estimate-id');
    expect(result[0].itemDescription).toBe('Test Description');
    expect(result[0].otherField).toBe('value');
    
    expect(result[1].id).toBe('mock-guid-123');
    expect(result[1].parentId).toBe('mock-guid-123');
    expect(result[1].estimateId).toBe('test-estimate-id');
    expect(result[1].itemDescription).toBe('Test Description (1)');
    expect(result[1].otherField).toBe('value');
  });

  it('should handle getTakeoffItemAndElementFromRowData with null input', () => {
    // Execute
    const result = component.getTakeoffItemAndElementFromRowData(null);
    
    // Assert
    expect(result).toBeNull();
  });
});
