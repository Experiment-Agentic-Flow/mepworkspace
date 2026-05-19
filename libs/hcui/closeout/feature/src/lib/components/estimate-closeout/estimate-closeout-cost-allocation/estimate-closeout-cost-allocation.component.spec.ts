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
  let capturedResizeCallback: ResizeObserverCallback | undefined;

  beforeEach(async () => {
    jest.resetAllMocks();
    capturedResizeCallback = undefined;

    // ResizeObserver is used instead of window.resize to detect zoom and container changes.
    // Capture the callback so tests can simulate resize events.
    global.ResizeObserver = jest.fn().mockImplementation((callback: ResizeObserverCallback) => {
      capturedResizeCallback = callback;
      return { observe: jest.fn(), disconnect: jest.fn(), unobserve: jest.fn() };
    }) as unknown as typeof ResizeObserver;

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

  /** Simulate a container resize / browser zoom via the ResizeObserver callback. */
  const triggerResize = () => capturedResizeCallback?.([], {} as ResizeObserver);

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
    it('should load saved bottom panel percent from localStorage', () => {
      // Arrange
      (localStorageService.get as jest.Mock).mockReturnValue(40);

      // Act
      const newComponent = TestBed.createComponent(EstimateCloseoutCostAllocationComponent).componentInstance;

      // Assert
      expect(newComponent.bottomPanelPercent).toBe(40);
      expect(newComponent.gridAreaPercent).toBe(60);
    });

    it('should use 50 as default percent when no saved value exists', () => {
      // Arrange
      (localStorageService.get as jest.Mock).mockReturnValue(null);

      // Act
      const newComponent = TestBed.createComponent(EstimateCloseoutCostAllocationComponent).componentInstance;

      // Assert
      expect(newComponent.bottomPanelPercent).toBe(50);
      expect(newComponent.gridAreaPercent).toBe(50);
    });

    it('should ignore legacy pixel values (> 100) from localStorage and use default percent', () => {
      // Arrange — old format stored pixels, e.g. 400px
      (localStorageService.get as jest.Mock).mockReturnValue(400);

      // Act
      const newComponent = TestBed.createComponent(EstimateCloseoutCostAllocationComponent).componentInstance;

      // Assert
      expect(newComponent.bottomPanelPercent).toBe(50);
      expect(newComponent.gridAreaPercent).toBe(50);
    });
  });

  describe('Lifecycle hooks', () => {
    it('should stop processing resizes after component is destroyed', fakeAsync(() => {
      // Arrange
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');

      // Act
      fixture.destroy();
      triggerResize();
      tick(200);

      // Assert — takeUntilDestroyed unsubscribed the resize pipeline
      expect(spy).not.toHaveBeenCalled();
    }));
  });

  describe('maxBottomPanelPercent', () => {
    it('should calculate max bottom panel percent based on container height and MIN_GRID_AREA_SIZE', fakeAsync(() => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });

      // Act
      triggerResize();
      tick(150);

      // Assert: Math.floor((1000 - 200) / 1000 * 100) = 80
      expect(component.maxBottomPanelPercent).toBe(80);
    }));

    it('should update max bottom panel percent when container height changes', fakeAsync(() => {
      // Arrange & Act — first container height
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      triggerResize();
      tick(150);
      // Math.floor((800 - 200) / 800 * 100) = 75
      expect(component.maxBottomPanelPercent).toBe(75);

      // Arrange & Act — second container height
      Object.defineProperty(window, 'innerHeight', { value: 1200, writable: true });
      triggerResize();
      tick(150);
      // Math.floor((1200 - 200) / 1200 * 100) = Math.floor(83.33) = 83
      expect(component.maxBottomPanelPercent).toBe(83);
    }));
  });

  describe('onDragEnd', () => {
    it('should update bottom panel percent and save to localStorage when drag ends', () => {
      // Arrange
      const event = { gutterNum: 1, sizes: [65, 35] } as IOutputData;

      // Act
      component.onDragEnd(event);

      // Assert
      expect(component.bottomPanelPercent).toBe(35);
      expect(component.gridAreaPercent).toBe(65);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.stringContaining('cost-allocation-containers-user-state'),
        35
      );
    });

    it('should handle equal split sizes', () => {
      // Arrange
      const event = { gutterNum: 1, sizes: [50, 50] } as IOutputData;

      // Act
      component.onDragEnd(event);

      // Assert
      expect(component.bottomPanelPercent).toBe(50);
      expect(component.gridAreaPercent).toBe(50);
      expect(localStorageService.set).toHaveBeenCalledWith(expect.any(String), 50);
    });

    it('should trigger grid refresh after drag end', fakeAsync(() => {
      // Arrange
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');
      const event = { gutterNum: 1, sizes: [60, 40] } as IOutputData;

      // Act
      component.onDragEnd(event);
      tick();

      // Assert
      expect(spy).toHaveBeenCalled();
    }));
  });

  describe('resize behaviour (applyLatestSplitSize)', () => {
    it('should recalculate maxBottomPanelPercent on resize without changing panel percents when within range', fakeAsync(() => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelPercent = 30;

      // Act
      triggerResize();
      tick(150);

      // Assert: max = 75%; 30 < 75 so no clamping
      expect(component.maxBottomPanelPercent).toBe(75);
      expect(component.bottomPanelPercent).toBe(30);
    }));

    it('should clamp bottom panel percent and save to localStorage when it exceeds the max allowed', fakeAsync(() => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelPercent = 90; // exceeds max of 75%

      // Act
      triggerResize();
      tick(150);

      // Assert: clamped to Math.floor((800-200)/800*100) = 75
      expect(component.bottomPanelPercent).toBe(75);
      expect(component.gridAreaPercent).toBe(25);
      expect(localStorageService.set).toHaveBeenCalled();
    }));

    it('should not modify percent values when they are within the allowed range', fakeAsync(() => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      component.bottomPanelPercent = 40;
      component.gridAreaPercent = 60;

      // Act
      triggerResize();
      tick(150);

      // Assert: max = 80%; 40 < 80 so values unchanged
      expect(component.bottomPanelPercent).toBe(40);
      expect(component.gridAreaPercent).toBe(60);
    }));
  });

  describe('grid refresh on container resize', () => {
    it('should call refreshGridDimensions after resize debounce completes', fakeAsync(() => {
      // Arrange
      const spy = jest.spyOn(component.costAllocationGrid, 'refreshGridDimensions');

      // Act — trigger before debounce (150 ms) completes
      triggerResize();
      tick(100);
      expect(spy).not.toHaveBeenCalled();

      // Act — let debounce and the internal setTimeout(0) in refreshGrid both fire
      tick(100);
      expect(spy).toHaveBeenCalled();
    }));
  });
});
