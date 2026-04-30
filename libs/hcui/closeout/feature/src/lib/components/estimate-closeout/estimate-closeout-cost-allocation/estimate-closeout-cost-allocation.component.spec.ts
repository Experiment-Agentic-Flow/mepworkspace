import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { MockComponent } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { IOutputData } from 'angular-split';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { CostAllocation } from '@hcworkspace/hcui/closeout/model';
import { signal } from '@angular/core';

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

const mockCloseoutFacade = {
  costAllocations: signal<CostAllocation[]>(mockCostAllocations),
};

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;
  let localStorageService: LocalStorageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EstimateCloseoutCostAllocationComponent,
        MockComponent(CostAllocationGridComponent),
        MockComponent(CostAllocationWbsTabsComponent),
      ],
      providers: [
        {
          provide: AuthenticateApi,
          useValue: {
            userId: jest.fn().mockReturnValue('test-user-id'),
          },
        },
        {
          provide: LocalStorageService,
          useValue: {
            get: jest.fn().mockReturnValue(null),
            set: jest.fn(),
          },
        },
        {
          provide: CloseoutFacade,
          useValue: mockCloseoutFacade,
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
    const compiled = fixture.nativeElement;
    const gridElement = compiled.querySelector('mep-cost-allocation-grid');
    expect(gridElement).toBeTruthy();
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
    it('should use 50% of window height as default size when no saved value exists', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.bottomPanelSize).toBe(Math.floor(800 * 0.5));
    });
  });

  describe('Lifecycle hooks', () => {
    it('should unsubscribe from resize events on destroy', fakeAsync(() => {
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');

      fixture.destroy();

      window.dispatchEvent(new Event('resize'));
      tick(200);

      expect(spy).not.toHaveBeenCalled();
    }));
  });

  describe('maxBottomPanelSize', () => {
    it('should calculate max bottom panel size based on window height and MIN_GRID_AREA_SIZE', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      window.dispatchEvent(new Event('resize'));
      tick(150);
      const expectedMax = 1000 - 200;

      expect(component.maxBottomPanelSize).toBe(expectedMax);
    }));

    it('should update when window height changes', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      window.dispatchEvent(new Event('resize'));
      tick(150);
      const expectedMax1 = 800 - 200;
      expect(component.maxBottomPanelSize).toBe(expectedMax1);

      Object.defineProperty(window, 'innerHeight', { value: 1200, writable: true });
      window.dispatchEvent(new Event('resize'));
      tick(150);
      const expectedMax2 = 1200 - 200;
      expect(component.maxBottomPanelSize).toBe(expectedMax2);
    }));
  });

  describe('onDragEnd', () => {
    it('should update bottom panel size and save to localStorage', () => {
      const event = { gutterNum: 1, sizes: [500, 300] } as IOutputData;

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(300);
      expect(component.gridAreaSize).toBe(500);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.stringContaining('cost-allocation-containers-user-state'),
        300
      );
    });

    it('should handle different split sizes', () => {
      const event = { gutterNum: 1, sizes: [400, 400] } as IOutputData;

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(400);
      expect(component.gridAreaSize).toBe(400);
      expect(localStorageService.set).toHaveBeenCalledWith(expect.any(String), 400);
    });

    it('should trigger grid refresh after drag end', fakeAsync(() => {
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');
      const event = { gutterNum: 1, sizes: [500, 300] } as IOutputData;

      component.onDragEnd(event);
      tick();

      expect(spy).toHaveBeenCalled();
    }));

    it('should limit bottom panel size to maxBottomPanelSize', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxSize = component.maxBottomPanelSize;
      const event = { gutterNum: 1, sizes: [0, maxSize + 100] } as IOutputData;

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(maxSize);
    });
  });

  describe('resize behaviour (applyLatestSplitSize)', () => {
    it('should correctly calculate sizes', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelSize = 300;

      window.dispatchEvent(new Event('resize'));
      tick(150);

      expect(component.gridAreaSize).toBe(800 - 300); // window height - bottom panel
      expect(component.bottomPanelSize).toBe(300);
    }));

    it('should limit bottom panel size when it exceeds maximum allowed', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxAllowedSize = 800 - 200;
      component.bottomPanelSize = 1000; // Exceeds max allowed

      window.dispatchEvent(new Event('resize'));
      tick(150);

      expect(component.bottomPanelSize).toBe(maxAllowedSize);
      expect(localStorageService.set).toHaveBeenCalled();
    }));

    it('should recalculate sizes when window dimensions change', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelSize = 300;
      window.dispatchEvent(new Event('resize'));
      tick(150);
      const initialGridAreaSize = component.gridAreaSize;

      // Change window height
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      window.dispatchEvent(new Event('resize'));
      tick(150);

      // Grid area should increase by 200px while bottom panel remains the same
      expect(component.gridAreaSize).toBe(initialGridAreaSize + 200);
      expect(component.bottomPanelSize).toBe(300);
    }));
  });

  describe('grid refresh on window resize', () => {
    it('should call refreshGrid on window resize after debounce', fakeAsync(() => {
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');

      window.dispatchEvent(new Event('resize'));
      tick(100); // before debounce completes
      expect(spy).not.toHaveBeenCalled();

      tick(100); // after debounce (150ms total > 150ms threshold)
      expect(spy).toHaveBeenCalled();
    }));
  });
});
