import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../../cost-allocation-grid/cost-allocation-grid.component';
import { CostAllocationWbsTabsComponent } from '../../cost-allocation-wbs-tabs/cost-allocation-wbs-tabs.component';
import { MockComponent } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;
  let localStorageService: LocalStorageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EstimateCloseoutCostAllocationComponent,
        MockComponent(CostAllocationGridComponent),
        MockComponent(CostAllocationWbsTabsComponent)
      ],
      providers: [
        {
          provide: AuthenticateApi,
          useValue: {
            userId: jest.fn().mockReturnValue('test-user-id')
          }
        },
        {
          provide: LocalStorageService,
          useValue: {
            get: jest.fn().mockReturnValue(null),
            set: jest.fn()
          }
        },
        provideZoneChangeDetection()
      ]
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
    describe('selectedItems signal', () => {
      it('should be initialized to 0', () => {
        expect(component.selectedItems()).toBe(0);
      });

      it('should update when set', () => {
        component.selectedItems.set(3);
        expect(component.selectedItems()).toBe(3);
      });
    });

    describe('hasSelection computed signal', () => {
      it('should return false when selectedItems is 0', () => {
        component.selectedItems.set(0);
        expect(component.hasSelection()).toBe(false);
      });

      it('should return true when selectedItems is greater than 0', () => {
        component.selectedItems.set(2);
        expect(component.hasSelection()).toBe(true);
      });

      it('should reactively update when selectedItems changes', () => {
        component.selectedItems.set(0);
        expect(component.hasSelection()).toBe(false);

        component.selectedItems.set(5);
        expect(component.hasSelection()).toBe(true);

        component.selectedItems.set(0);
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
      const savedSize = 400;
      (localStorageService.get as jest.Mock).mockReturnValue(savedSize);

      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.bottomPanelSize).toBe(savedSize);
    });

    it('should use 50% of window height as default size when no saved value exists', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.bottomPanelSize).toBe(Math.floor(800 * component.DEFAULT_BOTTOM_PANEL_RATIO));
    });
  });

  describe('Lifecycle hooks', () => {
    it('should remove window resize event listener in ngOnDestroy', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('should add window resize event listener in constructor', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      newFixture.componentInstance;

      expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });

  describe('maxBottomPanelSize', () => {
    it('should calculate max bottom panel size based on window height and MIN_GRID_AREA_SIZE', () => {
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      const expectedMax = 1000 - component.MIN_GRID_AREA_SIZE;

      expect(component.maxBottomPanelSize).toBe(expectedMax);
    });

    it('should update when window height changes', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const expectedMax1 = 800 - component.MIN_GRID_AREA_SIZE;
      expect(component.maxBottomPanelSize).toBe(expectedMax1);

      Object.defineProperty(window, 'innerHeight', { value: 1200, writable: true });
      const expectedMax2 = 1200 - component.MIN_GRID_AREA_SIZE;
      expect(component.maxBottomPanelSize).toBe(expectedMax2);
    });
  });

  describe('onDragEnd', () => {
    it('should update bottom panel size and save to localStorage', () => {
      const event = { sizes: [500, 300] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(300);
      expect(component.gridAreaSize).toBe(500);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.stringContaining('cost-allocation-containers-user-state'),
        300
      );
    });

    it('should handle different split sizes', () => {
      const event = { sizes: [400, 400] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(400);
      expect(component.gridAreaSize).toBe(400);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.any(String),
        400
      );
    });

    it('should trigger grid refresh after drag end', fakeAsync(() => {
      const mockGridComponent = { refreshGridDimensions: jest.fn() } as any;
      component.costAllocationGrid = mockGridComponent;
      const event = { sizes: [500, 300] };

      component.onDragEnd(event);
      tick();

      expect(mockGridComponent.refreshGridDimensions).toHaveBeenCalled();
    }));

    it('should limit bottom panel size to maxBottomPanelSize', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxSize = component.maxBottomPanelSize;
      const event = { sizes: [0, maxSize + 100] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(maxSize);
    });
  });

  describe('applyLatestSplitSize', () => {
    it('should correctly calculate sizes', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelSize = 300;

      (component as any).applyLatestSplitSize();

      expect(component.gridAreaSize).toBe(800 - 300); // window height - bottom panel
      expect(component.bottomPanelSize).toBe(300);
    });

    it('should limit bottom panel size when it exceeds maximum allowed', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxAllowedSize = 800 - component.MIN_GRID_AREA_SIZE;
      component.bottomPanelSize = 1000; // Exceeds max allowed

      (component as any).applyLatestSplitSize();

      expect(component.bottomPanelSize).toBe(maxAllowedSize);
      expect(localStorageService.set).toHaveBeenCalled();
    });

    it('should recalculate sizes when window dimensions change', () => {
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component.bottomPanelSize = 300;
      (component as any).applyLatestSplitSize();
      const initialGridAreaSize = component.gridAreaSize;

      // Change window height
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      (component as any).applyLatestSplitSize();

      // Grid area should increase by 200px while bottom panel remains the same
      expect(component.gridAreaSize).toBe(initialGridAreaSize + 200);
      expect(component.bottomPanelSize).toBe(300);
    });
  });

  describe('grid refresh on window resize', () => {
    it('should call refreshGrid on window resize', fakeAsync(() => {
      const mockGridComponent = { refreshGridDimensions: jest.fn() } as any;
      component.costAllocationGrid = mockGridComponent;

      (component as any).onWindowResize();
      tick();

      expect(mockGridComponent.refreshGridDimensions).toHaveBeenCalled();
    }));
  });
});
