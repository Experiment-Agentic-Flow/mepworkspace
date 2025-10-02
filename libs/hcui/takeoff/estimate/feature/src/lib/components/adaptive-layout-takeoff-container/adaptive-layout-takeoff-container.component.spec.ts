import { Component, ElementRef, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { GridRefreshService } from '@hcworkspace/hcui/takeoff/core/feature';
import { TakeoffContainerType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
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
  standalone: true,
})
class MockTakeoffAuditTrailComponent {
  refreshAuditTrail = jest.fn();
}

describe('AdaptiveLayoutTakeoffContainerComponent', () => {
  let component: AdaptiveLayoutTakeoffContainerComponent;
  let fixture: ComponentFixture<AdaptiveLayoutTakeoffContainerComponent>;
  let coreTakeoffFacade: CoreTakeoffFacade;
  let takeoffSuccessSubject: Subject<any>;
  let takeoffToolbarItemsServiceMock: Partial<TakeoffToolbarItemsService>;
  let localStorageService = MockService(LocalStorageService);
  let authenticateApi: AuthenticateApi;
  let gridRefreshService = MockService(GridRefreshService);

  afterEach(() => {
    jest.clearAllMocks();
  });

  beforeEach(() => {
    takeoffSuccessSubject = new Subject<any>();
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffSuccess$: takeoffSuccessSubject.asObservable(),
    });

    takeoffToolbarItemsServiceMock = {
      showHvacTakeoff: signal(true),
      showAssembliesTakeoff: signal(false),
      showEstimateAssembliesTakeoff: signal(true),
      showRecommendedTakeoff: signal(false),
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
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
        { provide: LocalStorageService, useValue: localStorageService },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: GridRefreshService, useValue: gridRefreshService },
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

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Lifecycle hooks', () => {
    it('should remove window resize event listener in ngOnDestroy', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      component.ngOnDestroy();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });

  describe('TakeoffToolbarItemsService properties', () => {
    it('should return showHvacTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showHvacTakeoff).toBe(true);
    });

    it('should return showAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
      expect(component.showAssembliesTakeoff).toBe(false);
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

  describe('Layout mode management', () => {
    it('should initialize with Standard layout when isSplitAuditTrailMode is false', () => {
      fixture.componentRef.setInput('isSplitAuditTrailMode', false);
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);
    });

    it('should set SplitAuditTrail layout when isSplitAuditTrailMode is true', () => {
      fixture.componentRef.setInput('isSplitAuditTrailMode', true);
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.SplitAuditTrail);
    });

    it('should automatically update takeoff layout mode when isSplitAuditTrailMode changes', () => {
      fixture.componentRef.setInput('isSplitAuditTrailMode', false);
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);

      fixture.componentRef.setInput('isSplitAuditTrailMode', true);
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.SplitAuditTrail);

      fixture.componentRef.setInput('isSplitAuditTrailMode', false);
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);
    });
  });

  describe('Panel management', () => {
    it('should emit the correct panel type when toolbar item changes in standard mode', () => {
      jest.spyOn(component.takeoffToolbarMenuClicked, 'emit');

      component.onStandardToolbarItemChange(ToolbarOptions.AuditTrail);

      expect(component.takeoffToolbarMenuClicked.emit).toHaveBeenCalledWith(TakeoffContainerType.AuditTrail);
    });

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
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.SplitAuditTrail;
      fixture.componentRef.setInput('activeContainer', TakeoffContainerType.AuditTrail);
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      takeoffSuccessSubject.next({});

      flushMicrotasks();

      expect(component.splitViewAuditTrail.refreshAuditTrail).toHaveBeenCalled();
    }));

    it('should not refresh audit trail when not in split audit trail mode', fakeAsync(() => {
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
      fixture.componentRef.setInput('activeContainer', TakeoffContainerType.AuditTrail);
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      takeoffSuccessSubject.next({});

      flushMicrotasks();

      expect(component.splitViewAuditTrail.refreshAuditTrail).not.toHaveBeenCalled();
    }));
  });

  describe('Utility methods', () => {
    it('should return correct active search container based on active search toolbar item', () => {
      component.activeSearchToolbarItem = ToolbarOptions.Favorites;
      expect(component.activeSearchContainer).toBe(TakeoffContainerType.Favorites);

      component.activeSearchToolbarItem = ToolbarOptions.AuditTrail;
      expect(component.activeSearchContainer).toBe(TakeoffContainerType.AuditTrail);
    });

    it('should calculate maxAuditTrailSize correctly based on window height and constants', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true });
      const expectedMax = 1000 - component.MIN_TAKEOFF_AREA_SIZE - component.BREADCRUMB_HEIGHT;

      // Act & Assert
      expect(component.maxAuditTrailSize).toBe(expectedMax);

      // Change window height
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const newExpectedMax = 800 - component.MIN_TAKEOFF_AREA_SIZE - component.BREADCRUMB_HEIGHT;
      expect(component.maxAuditTrailSize).toBe(newExpectedMax);
    });
  });

  describe('Area collapse and expand functionality', () => {
    it('should set appropriate sizes when collapseTakeoffArea is called', () => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      jest.spyOn(localStorageService, 'set');

      // Act
      component.collapseTakeoffArea();

      // Assert
      expect(component.takeoffAreaSize).toBe(component.MIN_TAKEOFF_AREA_SIZE);
      expect(component.auditTrailSize).toBe(component.maxAuditTrailSize);
      expect(component['splitConfig'].isContainerVisible).toBe(false);
      expect(localStorageService.set).toHaveBeenCalledWith(component.takeoffContainersStorageKey, component['splitConfig']);
    });

    it('should handle window resize and reapply split sizes', () => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: true, size: 300 };
      component.isTakeoffContainerCollapsed.set(false);
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const applyLatestSplitSizeSpy = jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});

      // Act
      (component as any).handleWindowResize();

      // Assert
      expect(applyLatestSplitSizeSpy).toHaveBeenCalled();
    });

    it('should not reapply split sizes when container is collapsed', () => {
      // Arrange
      component['splitConfig'] = { isContainerVisible: false, size: 300 };
      component.isTakeoffContainerCollapsed.set(true);
      const applyLatestSplitSizeSpy = jest.spyOn(component as any, 'applyLatestSplitSize').mockImplementation(() => {});

      // Act
      (component as any).handleWindowResize();

      // Assert
      expect(applyLatestSplitSizeSpy).not.toHaveBeenCalled();
    });

    it('should call refreshGridWithoutDataReload when collapseTakeoffArea is called in split audit trail mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.SplitAuditTrail;
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      // Act
      component.collapseTakeoffArea();

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });

    it('should not call refreshGridWithoutDataReload when collapseTakeoffArea is called in standard mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      // Act
      component.collapseTakeoffArea();

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).not.toHaveBeenCalled();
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
      expect(localStorageService.set).toHaveBeenCalledWith(component.takeoffContainersStorageKey, component['splitConfig']);
    });

    it('should correctly calculate sizes in applyLatestSplitSize', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component['splitConfig'] = { isContainerVisible: true, size: 300 };

      // Act
      (component as any).applyLatestSplitSize();

      // Assert
      expect(component.takeoffAreaSize).toBe(800 - component.BREADCRUMB_HEIGHT - 300); // window.innerHeight - breadcrumb - bottom panel
      expect(component.auditTrailSize).toBe(300);
    });

    it('should recalculate sizes when window dimensions change', () => {
      // Arrange - Set initial window height
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      component['splitConfig'] = { isContainerVisible: true, size: 300 };
      (component as any).applyLatestSplitSize();
      const initialTakeoffAreaSize = component.takeoffAreaSize;

      // Act - Change window height and trigger window resize
      Object.defineProperty(window, 'innerHeight', { value: 1000, writable: true }); // Increase height by 200px
      (component as any).handleWindowResize();
      (component as any).applyLatestSplitSize();

      // Assert - Takeoff area size should increase by 200px while audit trail remains the same size
      expect(component.takeoffAreaSize).toBe(initialTakeoffAreaSize + 200);
      expect(component.auditTrailSize).toBe(300); // Should remain the same
    });

    it('should limit bottom panel size when it exceeds maximum allowed', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxAllowedSize = window.innerHeight - component.MIN_TAKEOFF_AREA_SIZE - component.BREADCRUMB_HEIGHT;
      component['splitConfig'] = { isContainerVisible: true, size: 1000 }; // Exceeds max allowed
      jest.spyOn(localStorageService, 'set');

      // Act
      (component as any).applyLatestSplitSize();

      // Assert
      expect(component.auditTrailSize).toBe(maxAllowedSize); // Should be limited to max allowed
      expect(component['splitConfig'].size).toBe(maxAllowedSize); // Should update config
      expect(localStorageService.set).toHaveBeenCalled();
    });
  });
  describe('OnDragEnd functionality', () => {
    it('should update splitConfig and save to localStorage when onDragEnd is called', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const mockSizes = { sizes: [500, 264] };
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      jest.spyOn(localStorageService, 'set');
      jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(component['splitConfig'].size).toBe(264); // Should use the second size (audit trail)
      expect(component['splitConfig'].isContainerVisible).toBe(true);
      expect(localStorageService.set).toHaveBeenCalledWith(
        component.takeoffContainersStorageKey,
        component['splitConfig']
      );
      expect(component.isTakeoffContainerCollapsed.set).toHaveBeenCalledWith(false);
    });

    it('should detect collapsed state when audit trail size equals maxAuditTrailSize', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxSize = component.maxAuditTrailSize;
      const mockSizes = { sizes: [0, maxSize] }; // Second size equals max audit trail size
      component['splitConfig'] = { isContainerVisible: true, size: 50 };
      jest.spyOn(component.isTakeoffContainerCollapsed, 'set');

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(component['splitConfig'].isContainerVisible).toBe(false);
      expect(component.isTakeoffContainerCollapsed.set).toHaveBeenCalledWith(true);
    });

    it('should limit audit trail size to maxAuditTrailSize', () => {
      // Arrange
      Object.defineProperty(window, 'innerHeight', { value: 800, writable: true });
      const maxSize = component.maxAuditTrailSize;
      const mockSizes = { sizes: [0, maxSize + 100] }; // Exceeds max size
      component['splitConfig'] = { isContainerVisible: true, size: 50 };

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(component['splitConfig'].size).toBe(maxSize);
    });

    it('should trigger grid refresh when drag ends in split audit trail mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.SplitAuditTrail;
      const mockSizes = { sizes: [500, 264] };

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });

    it('should not trigger grid refresh when drag ends in standard mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
      const mockSizes = { sizes: [500, 264] };

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).not.toHaveBeenCalled();
    });
  });

  describe('Constructor initialization', () => {
    it('should set takeoffContainersStorageKey based on user id', () => {
      expect(component.takeoffContainersStorageKey).toBe('takeoff-containers-user-state-test-user-id');
    });

    it('should use default splitConfig values when localStorage has no stored value', () => {
      jest.spyOn(localStorageService, 'get').mockReturnValue(null);
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      expect(component['splitConfig']).toEqual({
        isContainerVisible: true,
        size: component.DEFAULT_AREA_SIZE,
      });
    });

    it('should use values from localStorage when localStorage has value', () => {
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 150,
      });
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      expect(component['splitConfig']).toEqual({
        isContainerVisible: true,
        size: 150,
      });
    });

    it('should add window resize event listener in constructor', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 150,
      });
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function));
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
        size: 1000,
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
