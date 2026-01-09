import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { MockComponent } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        EstimateCloseoutCostAllocationComponent,
        MockComponent(CostAllocationGridComponent)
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
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
    component = fixture.componentInstance;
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

  describe('handleWindowResize', () => {
    let localStorageService: LocalStorageService;

    beforeEach(() => {
      localStorageService = TestBed.inject(LocalStorageService);
      component.bottomContainerConfig = {
        isContainerVisible: true,
        size: 350
      };
    });

    it('should recalculate split sizes when window is resized', () => {
      const originalHeight = window.innerHeight;
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });

      component['handleWindowResize']();

      expect(component.gridSplitSize).toBe(1000 - 350);
      expect(component.bottomPanelSplitSize).toBe(350);

      Object.defineProperty(window, 'innerHeight', { value: originalHeight, writable: true });
    });

    it('should adjust bottom panel size if it exceeds max size after resize', () => {
      component.bottomContainerConfig.size = 900;
      Object.defineProperty(window, 'innerHeight', { value: 500, writable: true });

      component['handleWindowResize']();

      const maxSize = 500 - component.MIN_GRID_SIZE;
      expect(component.bottomPanelSplitSize).toBe(maxSize);
      expect(localStorageService.set).toHaveBeenCalled();
    });

    it('should use minimum size when bottom panel is not visible', () => {
      component.bottomContainerConfig.isContainerVisible = false;
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });

      component['handleWindowResize']();

      expect(component.bottomPanelSplitSize).toBe(component.BOTTOM_PANEL_MIN_SIZE);
      expect(component.gridSplitSize).toBe(800 - component.BOTTOM_PANEL_MIN_SIZE);
    });
  });

  describe('onDragEnd', () => {
    let localStorageService: LocalStorageService;

    beforeEach(() => {
      localStorageService = TestBed.inject(LocalStorageService);
      component.bottomContainerConfig = {
        isContainerVisible: true,
        size: 350
      };
    });

    it('should mark bottom panel as minimized when size equals BOTTOM_PANEL_MIN_SIZE', () => {
      const event = { sizes: [500, component.BOTTOM_PANEL_MIN_SIZE] };

      component.onDragEnd(event);

      expect(component.bottomContainerConfig.isContainerVisible).toBe(false);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ isContainerVisible: false })
      );
    });

    it('should update bottom panel size and mark as visible when not minimized', () => {
      const event = { sizes: [500, 400] };

      component.onDragEnd(event);

      expect(component.bottomContainerConfig.isContainerVisible).toBe(true);
      expect(component.bottomContainerConfig.size).toBe(400);
      expect(localStorageService.set).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ isContainerVisible: true, size: 400 })
      );
    });

    it('should respect max bottom panel size constraint', () => {
      Object.defineProperty(window, 'innerHeight', { value: 500, writable: true });
      const maxSize = component.maxBottomPanelSize;
      const event = { sizes: [100, maxSize + 100] };

      component.onDragEnd(event);

      expect(component.bottomContainerConfig.size).toBe(maxSize);
    });
  });

  describe('ngOnDestroy', () => {
    it('should remove resize event listener', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });
});
