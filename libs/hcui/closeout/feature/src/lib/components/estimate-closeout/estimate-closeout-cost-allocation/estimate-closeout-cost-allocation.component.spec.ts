import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateCloseoutCostAllocationComponent } from './estimate-closeout-cost-allocation.component';
import { CostAllocationGridComponent } from '../cost-allocation-grid/cost-allocation-grid.component';
import { MockComponent } from 'ng-mocks';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';

describe('EstimateCloseoutCostAllocationComponent', () => {
  let component: EstimateCloseoutCostAllocationComponent;
  let fixture: ComponentFixture<EstimateCloseoutCostAllocationComponent>;
  let localStorageService: LocalStorageService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstimateCloseoutCostAllocationComponent, MockComponent(CostAllocationGridComponent)],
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
    describe('totalItems signal', () => {
      it('should be initialized to 0', () => {
        expect(component.totalItems()).toBe(0);
      });

      it('should update when set', () => {
        component.totalItems.set(5);
        expect(component.totalItems()).toBe(5);
      });
    });

    describe('selectedItems signal', () => {
      it('should be initialized to 0', () => {
        expect(component.selectedItems()).toBe(0);
      });

      it('should update when set', () => {
        component.selectedItems.set(3);
        expect(component.selectedItems()).toBe(3);
      });
    });

    describe('hasItems computed signal', () => {
      it('should return false when totalItems is 0', () => {
        component.totalItems.set(0);
        expect(component.hasItems()).toBe(false);
      });

      it('should return true when totalItems is greater than 0', () => {
        component.totalItems.set(5);
        expect(component.hasItems()).toBe(true);
      });

      it('should reactively update when totalItems changes', () => {
        component.totalItems.set(0);
        expect(component.hasItems()).toBe(false);

        component.totalItems.set(10);
        expect(component.hasItems()).toBe(true);

        component.totalItems.set(0);
        expect(component.hasItems()).toBe(false);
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

  describe('localStorage persistence', () => {
    it('should generate storage key with user ID', () => {
      const expectedKey = 'cost-allocation-containers-user-state-test-user-id';

      const event = { sizes: [70, 30] };
      component.onDragEnd(event);

      expect(localStorageService.set).toHaveBeenCalledWith(expectedKey, 30);
    });

    it('should load saved bottom panel size from localStorage', () => {
      const savedSize = 40;
      (localStorageService.get as jest.Mock).mockReturnValue(savedSize);

      const newFixture = TestBed.createComponent(EstimateCloseoutCostAllocationComponent);
      const newComponent = newFixture.componentInstance;

      expect(newComponent.bottomPanelSize).toBe(savedSize);
    });

    it('should use default size when no saved value exists', () => {
      expect(component.bottomPanelSize).toBe(30);
    });

    it('should query localStorage with correct key including user ID', () => {
      const expectedKey = 'cost-allocation-containers-user-state-test-user-id';

      TestBed.createComponent(EstimateCloseoutCostAllocationComponent);

      expect(localStorageService.get).toHaveBeenCalledWith(expectedKey);
    });
  });

  describe('onDragEnd', () => {
    it('should update bottom panel size and save to localStorage', () => {
      const event = { sizes: [70, 30] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(30);
      expect(localStorageService.set).toHaveBeenCalledWith('cost-allocation-containers-user-state-test-user-id', 30);
    });

    it('should handle different split sizes', () => {
      const event = { sizes: [60, 40] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(40);
      expect(localStorageService.set).toHaveBeenCalledWith('cost-allocation-containers-user-state-test-user-id', 40);
    });

    it('should use the second element of sizes array as bottom panel size', () => {
      const event = { sizes: [50, 50] };

      component.onDragEnd(event);

      expect(component.bottomPanelSize).toBe(50);
    });

    it('should call localStorage set method once per drag end', () => {
      const event = { sizes: [75, 25] };

      component.onDragEnd(event);

      expect(localStorageService.set).toHaveBeenCalledTimes(1);
    });
  });
});
