import {
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  signal,
  provideZoneChangeDetection,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { AdaptiveLayoutTakeoffContainerComponent } from './adaptive-layout-takeoff-container.component';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

@Component({
  selector: 'mep-takeoff-audit-trail',
  template: '<div>Mock Audit Trail</div>',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
class MockTakeoffAuditTrailComponent {
  refreshAuditTrail = jest.fn();
}

describe('AdaptiveLayoutTakeoffContainerComponent', () => {
  let component: AdaptiveLayoutTakeoffContainerComponent;
  let fixture: ComponentFixture<AdaptiveLayoutTakeoffContainerComponent>;
  let coreTakeoffApi: CoreTakeoffApi;
  let takeoffCreatedSubject: Subject<any>;
  let takeoffToolbarItemsServiceMock: Partial<TakeoffToolbarItemsService>;
  let localStorageService = MockService(LocalStorageService);
  let authenticateApi: AuthenticateApi;
  let gridRefreshService = MockService(GridRefreshService);
  let capturedResizeCallback: ResizeObserverCallback | undefined;

  afterEach(() => {
    jest.clearAllMocks();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    capturedResizeCallback = undefined;

    // ResizeObserver replaces window.resize for zoom-safe container size detection.
    global.ResizeObserver = jest.fn().mockImplementation((callback: ResizeObserverCallback) => {
      capturedResizeCallback = callback;
      return { observe: jest.fn(), disconnect: jest.fn(), unobserve: jest.fn() };
    }) as unknown as typeof ResizeObserver;

    takeoffCreatedSubject = new Subject<any>();
    coreTakeoffApi = MockService(CoreTakeoffApi, {
      takeoffCreated$: takeoffCreatedSubject.asObservable(),
    });

    takeoffToolbarItemsServiceMock = {
      showHvacTakeoff: signal(true),
      showAssembliesTakeoff: signal(false),
      showEstimateAssembliesTakeoff: signal(true),
      showRecommendedTakeoff: signal(false),
      showSpecializedTakeoff: signal(false),
      designationsEnabled: signal(true),
    };
    spyOnAllFunctions(gridRefreshService);

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('test-user-id');
      },
    });

    TestBed.configureTestingModule({
      declarations: [AdaptiveLayoutTakeoffContainerComponent],
      imports: [MockTakeoffAuditTrailComponent],
      providers: [
        { provide: CoreTakeoffApi, useValue: coreTakeoffApi },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: GridRefreshService, useValue: gridRefreshService },
        provideZoneChangeDetection(),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('activeContainer', TakeoffContainerType.Library);
    fixture.componentRef.setInput('isPanelOpen', true);
    fixture.componentRef.setInput('isQuantityReadOnly', false);

    fixture.detectChanges();
  });

  /** Simulate a container resize / browser zoom via the ResizeObserver callback. */
  const triggerResize = () => capturedResizeCallback?.([], {} as ResizeObserver);

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Lifecycle hooks', () => {
    it('should disconnect ResizeObserver and stop processing resizes after destroy', fakeAsync(() => {
      // Arrange
      const applyLatestSplitSizeSpy = jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});
      component['splitConfig'] = { isContainerVisible: true, size: 40 };

      // Act
      fixture.destroy();
      triggerResize();
      tick(200);

      // Assert â€” takeUntilDestroyed unsubscribed the resize pipeline
      expect(applyLatestSplitSizeSpy).not.toHaveBeenCalled();
    }));
  });

  describe('TakeoffToolbarItemsService properties', () => {
    it('should return showHvacTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showHvacTakeoff).toBe(true);
    });

    it('should return showAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showAssembliesTakeoff).toBe(false);
    });

    it('should return showSpecializedTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showSpecializedTakeoff).toBe(false);
    });

    it('should return showEstimateAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showEstimateAssembliesTakeoff).toBe(true);
    });

    it('should return showRecommendedTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showRecommendedTakeoff).toBe(false);
    });
    it('should return designationsEnabled with correct value from takeoffToolbarItemsService ', () => {
      expect(component.designationsEnabled).toBe(true);
    });
  });

  describe('Panel management', () => {
    it('should update active search toolbar item when toolbar item changes in split view', () => {
      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(component.activeSearchToolbarItem).toBe(ToolbarOptions.Favorites);
    });

    it('should set isTakeoffContainerCollapsed on false when toolbar item changes in split view and isTakeoffContainerCollapsed is true', () => {
      component.isTakeoffContainerCollapsed.set(true);
      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(component.activeSearchToolbarItem).toBe(ToolbarOptions.Favorites);
      expect(component.isTakeoffContainerCollapsed()).toBe(false);
    });

    it('should not modify isTakeoffContainerCollapsed when it is already false', () => {
      component.isTakeoffContainerCollapsed.set(false);
      const setCollapsedSpy = jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(setCollapsedSpy).not.toHaveBeenCalled();
    });

    it('should emit the correct panel type when split view search item changes', () => {
      jest.spyOn(component.takeoffToolbarMenuClicked, 'emit');

      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(component.takeoffToolbarMenuClicked.emit).toHaveBeenCalledWith(TakeoffContainerType.Favorites);
    });

    it('should correctly map toolbar options to container types', () => {
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.Favorites)).toBe(TakeoffContainerType.Favorites);
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.AuditTrail)).toBe(
        TakeoffContainerType.AuditTrail
      );
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.CustomItem)).toBe(
        TakeoffContainerType.CustomItem
      );
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.Search)).toBe(TakeoffContainerType.Library);
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.Assemblies)).toBe(
        TakeoffContainerType.Assemblies
      );
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.EstimateAssemblies)).toBe(
        TakeoffContainerType.EstimateAssemblies
      );
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.HVAC)).toBe(TakeoffContainerType.HVAC);
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.Recommended)).toBe(
        TakeoffContainerType.Recommended
      );
      expect(component.mapToolbarOptionToContainerType(ToolbarOptions.Designations)).toBe(
        TakeoffContainerType.Designations
      );
    });

    it('should handle invalid toolbar options by returning Library container type', () => {
      const invalidOption = 'InvalidOption' as unknown as ToolbarOptions;
      expect(component.mapToolbarOptionToContainerType(invalidOption)).toBe(TakeoffContainerType.Library);
    });
  });

  describe('Audit trail functionality', () => {
    it('should emit selected item ID when onSelectItemId is called', () => {
      jest.spyOn(component.selectItemIdFromAuditTrail, 'emit');
      const testId = 'test-id-123';

      component.onSelectItemId(testId);

      expect(component.selectItemIdFromAuditTrail.emit).toHaveBeenCalledWith(testId);
    });

    it('should refresh audit trail when takeoff success event occurs', fakeAsync(() => {
      fixture.componentRef.setInput('activeContainer', TakeoffContainerType.AuditTrail);
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      takeoffCreatedSubject.next({});

      flushMicrotasks();

      expect(component.splitViewAuditTrail.refreshAuditTrail).toHaveBeenCalled();
    }));
  });

  describe('Utility methods', () => {
    it('should return correct active search container based on active search toolbar item', () => {
      component.activeSearchToolbarItem = ToolbarOptions.Favorites;
      expect(component.activeSearchContainer).toBe(TakeoffContainerType.Favorites);

      component.activeSearchToolbarItem = ToolbarOptions.AuditTrail;
      expect(component.activeSearchContainer).toBe(TakeoffContainerType.AuditTrail);
    });

    it('should calculate maxAuditTrailPercent correctly based on window height and constants', () => {
      // Arrange & Act
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      // Math.floor((1000 - 36 - 113) / (1000 - 36) * 100) = Math.floor(851/964*100) = 88
      expect(component.maxAuditTrailPercent).toBe(88);

      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      // Math.floor((800 - 36 - 113) / (800 - 36) * 100) = Math.floor(651/764*100) = 85
      expect(component.maxAuditTrailPercent).toBe(85);
    });
  });

  describe('Area collapse and expand functionality', () => {
    it('should set percent sizes correctly when collapseTakeoffArea is called', () => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      jest.spyOn(localStorageService, 'set');

      // Act
      component.collapseTakeoffArea();

      // Assert: takeoffAreaPercent = Math.ceil(113 / (800-36) * 100) = Math.ceil(14.79) = 15
      const availableHeight = 800 - component.BREADCRUMB_HEIGHT;
      const expectedTakeoffPercent = Math.ceil((component.MIN_TAKEOFF_AREA_SIZE / availableHeight) * 100);
      expect(component.takeoffAreaPercent).toBe(expectedTakeoffPercent);
      expect(component.auditTrailPercent).toBe(100 - expectedTakeoffPercent);
      expect(component['splitConfig'].isContainerVisible).toBe(false);
      expect(localStorageService.set).toHaveBeenCalledWith(
        component.takeoffContainersStorageKey,
        component['splitConfig']
      );
    });

    it('should reapply split sizes on container resize when panel is visible', fakeAsync(() => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: true, size: 40 };
      const spy = jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});

      // Act
      triggerResize();
      tick(150);

      // Assert
      expect(spy).toHaveBeenCalled();
    }));

    it('should not reapply split sizes on resize when panel is collapsed', fakeAsync(() => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: false, size: 40 };
      const spy = jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});

      // Act
      triggerResize();
      tick(150);

      // Assert
      expect(spy).not.toHaveBeenCalled();
    }));
  });

  it('should set isContainerVisible to true when expandTakeoffArea is called', () => {
    // Arrange
    component['splitConfig'] = { isContainerVisible: false, size: 50 };
    jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});
    jest.spyOn(localStorageService, 'set');

    // Act
    component.expandTakeoffArea();

    // Assert
    expect(component['splitConfig'].isContainerVisible).toBe(true);
    expect(component['applyLatestSplitSize']).toHaveBeenCalled();
    expect(localStorageService.set).toHaveBeenCalledWith(
      component.takeoffContainersStorageKey,
      component['splitConfig']
    );
  });

  it('should correctly calculate percent sizes in applyLatestSplitSize', () => {
    // Arrange
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    component['splitConfig'] = { isContainerVisible: true, size: 40 }; // 40% audit trail

    // Act
    (component as any).applyLatestSplitSize();

    // Assert
    expect(component.auditTrailPercent).toBe(40);
    expect(component.takeoffAreaPercent).toBe(60);
  });

  it('should recalculate maxAuditTrailPercent but keep saved percent unchanged when window dimensions change', () => {
    // Arrange
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    component['splitConfig'] = { isContainerVisible: true, size: 40 };
    (component as any).applyLatestSplitSize();

    // Act â€” change window height (simulates zoom)
    Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
    (component as any).applyLatestSplitSize();

    // Assert â€” percent stays the same since 40 is still within the new max
    expect(component.auditTrailPercent).toBe(40);
    expect(component.takeoffAreaPercent).toBe(60);
  });

  it('should clamp audit trail percent to maxAuditTrailPercent when it exceeds the allowed maximum', () => {
    // Arrange
    Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
    // max = Math.floor((764 - 113) / 764 * 100) = 85
    component['splitConfig'] = { isContainerVisible: true, size: 95 }; // exceeds max
    jest.spyOn(localStorageService, 'set');

    // Act
    (component as any).applyLatestSplitSize();

    // Assert
    expect(component.auditTrailPercent).toBe(85);
    expect(component['splitConfig'].size).toBe(85);
    expect(localStorageService.set).toHaveBeenCalled();
  });

  describe('OnDragEnd functionality', () => {
    it('should update splitConfig and save to localStorage when onDragEnd is called', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const mockSizes = { sizes: [60, 40] }; // percent values
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      jest.spyOn(localStorageService, 'set');
      jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      // Act
      component.onDragEnd(mockSizes as any);

      // Assert
      expect(component['splitConfig'].size).toBe(40);
      expect(component['splitConfig'].isContainerVisible).toBe(true);
      expect(localStorageService.set).toHaveBeenCalledWith(
        component.takeoffContainersStorageKey,
        component['splitConfig']
      );
      expect(component.isTakeoffContainerCollapsed.set).toHaveBeenCalledWith(false);
    });

    it('should detect collapsed state when audit trail percent equals maxAuditTrailPercent', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxPercent = component.maxAuditTrailPercent; // 85
      const mockSizes = { sizes: [100 - maxPercent, maxPercent] };
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      // Act
      component.onDragEnd(mockSizes as any);

      // Assert
      expect(component['splitConfig'].isContainerVisible).toBe(false);
      expect(component.isTakeoffContainerCollapsed.set).toHaveBeenCalledWith(true);
    });

    it('should detect collapse when audit trail percent exceeds maxAuditTrailPercent', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxPercent = component.maxAuditTrailPercent; // 85
      const mockSizes = { sizes: [0, maxPercent + 10] }; // exceeds max → treated as collapse
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      // Act
      component.onDragEnd(mockSizes as any);

      // Assert — exceeding max is treated as collapsed; size is NOT updated
      expect(component['splitConfig'].isContainerVisible).toBe(false);
      expect(component.isTakeoffContainerCollapsed.set).toHaveBeenCalledWith(true);
    });

    it('should trigger grid refresh when drag ends', () => {
      // Arrange
      const mockSizes = { sizes: [60, 40] };

      // Act
      component.onDragEnd(mockSizes as any);

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });
  });

  describe('Constructor initialization', () => {
    it('should set takeoffContainersStorageKey based on user id', () => {
      expect(component.takeoffContainersStorageKey).toBe('takeoff-containers-user-state-test-user-id');
    });

    it('should use DEFAULT_AUDIT_TRAIL_PERCENT as default size when localStorage has no stored value', () => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);

      // Act
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      // Assert
      expect(component['splitConfig']).toEqual({
        isContainerVisible: true,
        size: component.DEFAULT_AUDIT_TRAIL_PERCENT,
      });
    });

    it('should use percent size value from localStorage when it is valid (â‰¤ 100)', () => {
      // Arrange
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 40, // percent value â‰¤ 100
      });

      // Act
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      // Assert
      expect(component['splitConfig']).toEqual({
        isContainerVisible: true,
        size: 40,
      });
    });

    it('should convert legacy pixel size values (> 100) from localStorage to percent', () => {
      // Arrange â€” old format stored pixels (e.g. 300px at 768px window = ~41%)
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 300,
      });

      // Act
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      // Assert: converted value must be a valid percent
      expect(component['splitConfig'].size).toBeLessThanOrEqual(100);
      expect(component['splitConfig'].size).toBeGreaterThan(0);
    });

    it('should set up ResizeObserver on host element in ngAfterViewInit', () => {
      // Arrange â€” ResizeObserver already mocked in beforeEach
      jest.spyOn(localStorageService, 'get').mockReturnValue({ isContainerVisible: true, size: 40 });

      // Act â€” detectChanges triggers ngAfterViewInit
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      fixture.detectChanges();

      // Assert
      expect(global.ResizeObserver).toHaveBeenCalled();
      expect(capturedResizeCallback).toBeDefined();
    });

    it('should not trigger collapse/expand when isTakeoffContainerCollapsed is undefined', () => {
      const collapseSpy = jest.spyOn(component, 'collapseTakeoffArea');
      const expandSpy = jest.spyOn(component, 'expandTakeoffArea');
      component.isTakeoffContainerCollapsed.set(undefined);
      expect(collapseSpy).not.toHaveBeenCalled();
      expect(expandSpy).not.toHaveBeenCalled();
    });

    it('should trigger collapse when isTakeoffContainerCollapsed is true', fakeAsync(() => {
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;
      // Set up the initial state
      component['splitConfig'] = {
        isContainerVisible: true,
        size: 50,
      };
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      const collapseSpy = jest.spyOn(component, 'collapseTakeoffArea').mockImplementation(() => {});
      const expandSpy = jest.spyOn(component, 'expandTakeoffArea').mockImplementation(() => {});
      // Trigger the effect by setting isTakeoffContainerCollapsed
      component.isTakeoffContainerCollapsed.set(true);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      expect(collapseSpy).toHaveBeenCalled();
      expect(expandSpy).not.toHaveBeenCalled();
    }));

    it('should trigger expandTakeoffArea when isTakeoffContainerCollapsed is false', fakeAsync(() => {
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;
      // Set up the initial state
      component.isTakeoffContainerCollapsed.set(true);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      const collapseSpy = jest.spyOn(component, 'collapseTakeoffArea').mockImplementation(() => {});
      const expandSpy = jest.spyOn(component, 'expandTakeoffArea').mockImplementation(() => {});
      // Trigger the effect by setting isTakeoffContainerCollapsed
      component.isTakeoffContainerCollapsed.set(false);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      expect(collapseSpy).not.toHaveBeenCalled();
      expect(expandSpy).toHaveBeenCalled();
    }));
  });
});
