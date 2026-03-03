import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { MockComponent } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { CostAllocation } from '@hcworkspace/hcui/closeout/model';

const mockCostAllocations: CostAllocation[] = [
  {
    id: 'alloc-1',
    description: 'Indirect Labor',
    costGroupName: 'IndirectLabor',
    cost: 1000,
    wbsCostAllocations: [],
  } as any,
  { id: 'alloc-2', description: 'Overhead', costGroupName: 'Overhead', cost: 2000, wbsCostAllocations: [] } as any,
];

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;
  let localStorageService: LocalStorageService;
  let mockCloseoutFacade: { costAllocations: ReturnType<typeof signal> };

  beforeEach(async () => {
    mockCloseoutFacade = {
      costAllocations: signal<CostAllocation[]>([]),
    };

    await TestBed.configureTestingModule({
      imports: [
        EstimateCloseoutCostAllocationComponent,
        MockComponent(CostAllocationGridComponent),
        MockComponent(CostAllocationWbsTabsComponent),
      ],
      providers: [
        { provide: CloseoutFacade, useValue: mockCloseoutFacade },
        {
          provide: AuthenticateApi,
          useValue: { userId: jest.fn().mockReturnValue('test-user-id') },
        },
        {
          provide: LocalStorageService,
          useValue: { get: jest.fn().mockReturnValue(null), set: jest.fn() },
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
    localStorageService = TestBed.inject(LocalStorageService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render cost allocation grid', () => {
    expect(fixture.nativeElement.querySelector('mep-cost-allocation-grid')).toBeTruthy();
  });

  describe('costAllocations', () => {
    it('should derive costAllocations from CloseoutFacade', () => {
      // costAllocations is a reference to the facade signal
      expect(component.costAllocations).toBe(mockCloseoutFacade.costAllocations);
    });

    it('should initially have empty costAllocations', () => {
      expect(component.costAllocations()).toEqual([]);
    });

    it('should reflect updated costAllocations from the facade', () => {
      mockCloseoutFacade.costAllocations.set(mockCostAllocations);
      expect(component.costAllocations()).toEqual(mockCostAllocations);
    });
  });

  describe('signals and computed signals', () => {
    describe('selectedCostAllocations signal', () => {
      it('should be initialized to empty array', () => {
        expect(component.selectedCostAllocations()).toEqual([]);
      });

      it('should update when set', () => {
        component.selectedCostAllocations.set(mockCostAllocations);
        expect(component.selectedCostAllocations()).toEqual(mockCostAllocations);
      });
    });

    describe('hasSelection computed signal', () => {
      it('should return false when selectedCostAllocations is empty', () => {
        component.selectedCostAllocations.set([]);
        expect(component.hasSelection()).toBe(false);
      });

      it('should return true when selectedCostAllocations has items', () => {
        component.selectedCostAllocations.set(mockCostAllocations);
        expect(component.hasSelection()).toBe(true);
      });

      it('should reactively update when selectedCostAllocations changes', () => {
        component.selectedCostAllocations.set([]);
        expect(component.hasSelection()).toBe(false);

        component.selectedCostAllocations.set(mockCostAllocations);
        expect(component.hasSelection()).toBe(true);

        component.selectedCostAllocations.set([]);
        expect(component.hasSelection()).toBe(false);
      });
    });
  });

  describe('showBottomPanel computed signal', () => {
    it('should return false when gridItemCount is 0', () => {
      component.gridItemCount.set(0);
      expect(component.showBottomPanel()).toBe(false);
    });

    it('should return true when gridItemCount is greater than 0', () => {
      component.gridItemCount.set(5);
      expect(component.showBottomPanel()).toBe(true);
    });

    it('should reactively update when gridItemCount changes', () => {
      component.gridItemCount.set(0);
      expect(component.showBottomPanel()).toBe(false);

      component.gridItemCount.set(10);
      expect(component.showBottomPanel()).toBe(true);

      component.gridItemCount.set(0);
      expect(component.showBottomPanel()).toBe(false);
    });
  });

  describe('localStorage persistence', () => {
    it('should load saved bottom panel size from localStorage', () => {
      const savedSize = 40;
      (localStorageService.get as jest.Mock).mockReturnValue(savedSize);

      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.bottomPanelSize).toBe(savedSize);
    });

    it('should use the defaultBottomPanelSize (30) when localStorage has no saved value', () => {
      expect(component.bottomPanelSize).toBe(30);
    });

    it('should accept a custom defaultBottomPanelSize input value', () => {
      (localStorageService.get as jest.Mock).mockReturnValue(null);
      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      newFixture.componentRef.setInput('defaultBottomPanelSize', 50);
      newFixture.detectChanges();
      const newComponent = newFixture.componentInstance;

      expect(newComponent.defaultBottomPanelSize()).toBe(50);
    });

    it('should include userId in the storage key', () => {
      component.onDragEnd({ sizes: [70, 30] });

      expect(localStorageService.set).toHaveBeenCalledWith(expect.stringContaining('test-user-id'), expect.any(Number));
    });
  });

  describe('onDragEnd', () => {
    it('should update bottomPanelSize from the second size value', () => {
      component.onDragEnd({ sizes: [70, 30] });
      expect(component.bottomPanelSize).toBe(30);
    });

    it('should persist the bottom panel size to localStorage', () => {
      component.onDragEnd({ sizes: [70, 30] });
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.stringContaining('cost-allocation-containers-user-state'),
        30
      );
    });

    it('should handle different split sizes', () => {
      component.onDragEnd({ sizes: [60, 40] });
      expect(component.bottomPanelSize).toBe(40);
      expect(localStorageService.set).toHaveBeenCalledWith(expect.any(String), 40);
    });
  });
});
