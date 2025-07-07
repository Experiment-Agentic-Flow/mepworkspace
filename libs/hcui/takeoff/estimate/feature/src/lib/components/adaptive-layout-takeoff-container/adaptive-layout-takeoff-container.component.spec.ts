import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { AdaptiveLayoutTakeoffContainerComponent } from './adaptive-layout-takeoff-container.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Observable, Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA, Signal, Component } from '@angular/core';
import { TakeoffBottomPanelType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { SplitComponent } from 'angular-split';
import { SplitPanelManagerService } from '../../services/split-panel-manager.service';
import { MockService } from 'ng-mocks';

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
  let splitPanelManagerServiceMock: SplitPanelManagerService;

  afterEach(() => {
    jest.clearAllMocks();
  });

  beforeEach(() => {
    // Create mocks
    takeoffSuccessSubject = new Subject<any>();
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffSuccess$: takeoffSuccessSubject.asObservable(),
    });

    splitPanelManagerServiceMock = MockService(SplitPanelManagerService, {
      getDefaultSizes: jest.fn().mockReturnValue([60, 40]),
      getMaximizedSizes: jest.fn().mockReturnValue([0, 100]),
      togglePanelMaximize: jest.fn().mockImplementation((_splitInstance, isMaximized, _originalSizes) => !isMaximized),
    });

    TestBed.configureTestingModule({
      declarations: [AdaptiveLayoutTakeoffContainerComponent],
      imports: [MockTakeoffAuditTrailComponent],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: SplitPanelManagerService, useValue: splitPanelManagerServiceMock },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    // Create component instance
    fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
    component = fixture.componentInstance;

    component.activePanel = TakeoffBottomPanelType.Library;
    component.isPanelOpen = true;
    component.isQuantityReadOnly = false;
    component.showHvacTakeoff$ = of(true);
    component.showAssembliesTakeoff$ = of(true);
    component.showEstimateAssembliesTakeoff$ = of(true);
    component.showRecommendedTakeoff$ = of(true);
    component.designationsEnabled = (() => true) as Signal<boolean>;
    component.isAutoFittingsEnabled$ = of(true);

    fixture.detectChanges();

    coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Layout mode management', () => {
    it('should initialize with Standard layout when isSplitAuditTrailMode is false', () => {
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();

      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);
    });

    it('should set SplitAuditTrail layout when isSplitAuditTrailMode is true', () => {
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();

      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.SplitAuditTrail);
    });

    it('should automatically update takeoff layout mode when isSplitAuditTrailMode changes', () => {
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);

      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.SplitAuditTrail);

      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      expect(component.activeTakeoffLayoutMode).toBe(TakeoffLayoutMode.Standard);
    });

    it('should reset maximized state when changing layout mode', () => {
      component.isAuditTrailMaximized = true;

      component.isSplitAuditTrailMode = !component.isSplitAuditTrailMode;
      fixture.detectChanges();

      expect(component.isAuditTrailMaximized).toBeFalsy();
    });

    it('should initialize split sizes when entering SplitAuditTrail mode with split instance available', fakeAsync(() => {
      // Create the mock function first
      const setVisibleAreaSizesMock = jest.fn();

      // Then create the mock instance with the function
      const mockSplitInstance = {
        setVisibleAreaSizes: setVisibleAreaSizesMock,
      } as unknown as SplitComponent;

      component.splitInstance = mockSplitInstance;

      // Set original sizes for the test
      component.originalSplitSizes = [40, 60];

      // Change to split mode
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();

      // Flush microtasks to execute queueMicrotask callback
      flushMicrotasks();

      // Verify split sizes were initialized
      expect(setVisibleAreaSizesMock).toHaveBeenCalledWith(component.originalSplitSizes);
    }));

    it('should not set sizes when entering Standard mode even with split instance available', fakeAsync(() => {
      // Create the mock function first
      const setVisibleAreaSizesMock = jest.fn();

      // Then create the mock instance with the function
      const mockSplitInstance = {
        setVisibleAreaSizes: setVisibleAreaSizesMock,
      } as unknown as SplitComponent;

      // Set the mock instance
      component.splitInstance = mockSplitInstance;

      // First make sure we're in split mode
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      flushMicrotasks();

      // Reset the mock for a clean test
      setVisibleAreaSizesMock.mockClear();

      // Change to standard mode
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      flushMicrotasks();

      // Verify split sizes were not set (since we're not in SplitAuditTrail mode)
      expect(setVisibleAreaSizesMock).not.toHaveBeenCalled();
    }));

    it('should handle null splitInstance gracefully when entering SplitAuditTrail mode', fakeAsync(() => {
      // Ensure splitInstance is null
      component.splitInstance = null;

      // Change to split mode
      component.isSplitAuditTrailMode = true;

      // This test will pass if no exception is thrown during fixture detection and microtask flushing
      expect(() => {
        fixture.detectChanges();
        flushMicrotasks();
      }).not.toThrow();
    }));
  });

  describe('Panel management', () => {
    it('should emit the correct panel type when toolbar item changes in standard mode', () => {
      jest.spyOn(component.takeoffToolbarMenuClicked, 'emit');

      component.onStandardToolbarItemChange(ToolbarOptions.AuditTrail);

      expect(component.takeoffToolbarMenuClicked.emit).toHaveBeenCalledWith(TakeoffBottomPanelType.AuditTrail);
    });

    it('should update active search toolbar item when toolbar item changes in split view', () => {
      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(component.activeSearchToolbarItem).toBe(ToolbarOptions.Favorites);
    });

    it('should emit the correct panel type when split view search item changes', () => {
      jest.spyOn(component.takeoffToolbarMenuClicked, 'emit');

      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);

      expect(component.takeoffToolbarMenuClicked.emit).toHaveBeenCalledWith(TakeoffBottomPanelType.Favorites);
    });

    it('should correctly map toolbar options to panel types', () => {
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Favorites)).toBe(TakeoffBottomPanelType.Favorites);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.AuditTrail)).toBe(TakeoffBottomPanelType.AuditTrail);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.CustomItem)).toBe(TakeoffBottomPanelType.CustomItem);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Search)).toBe(TakeoffBottomPanelType.Library);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Assemblies)).toBe(TakeoffBottomPanelType.Assemblies);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.EstimateAssemblies)).toBe(
        TakeoffBottomPanelType.EstimateAssemblies
      );
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.HVAC)).toBe(TakeoffBottomPanelType.HVAC);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Recommended)).toBe(
        TakeoffBottomPanelType.Recommended
      );
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Designations)).toBe(
        TakeoffBottomPanelType.Designations
      );
    });

    it('should handle invalid toolbar options by returning Library panel type', () => {
      const invalidOption = 'InvalidOption' as unknown as ToolbarOptions;
      expect(component.mapToolbarOptionToPanelType(invalidOption)).toBe(TakeoffBottomPanelType.Library);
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
      component.activePanel = TakeoffBottomPanelType.AuditTrail;
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      takeoffSuccessSubject.next({});

      flushMicrotasks();

      expect(component.splitViewAuditTrail.refreshAuditTrail).toHaveBeenCalled();
    }));

    it('should not refresh audit trail when not in split audit trail mode', fakeAsync(() => {
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      takeoffSuccessSubject.next({});

      flushMicrotasks();

      expect(component.splitViewAuditTrail.refreshAuditTrail).not.toHaveBeenCalled();
    }));
  });

  describe('Split view panel functionality', () => {
    it('should toggle audit trail maximized state when toggleAuditTrailMaximize is called', () => {
      component.isAuditTrailMaximized = false;

      component.onGutterDblClick();

      expect(splitPanelManagerServiceMock.togglePanelMaximize).toHaveBeenCalled();
      expect(component.isAuditTrailMaximized).toBeTruthy();
    });

    it('should update originalSplitSizes when onDragEnd is called and not maximized', () => {
      const testSizes = [30, 70];
      component.isAuditTrailMaximized = false;

      component.onDragEnd(testSizes);

      expect(component.originalSplitSizes).toEqual(testSizes);
    });

    it('should not update originalSplitSizes when onDragEnd is called and maximized', () => {
      const initialSizes = [50, 50];
      component.originalSplitSizes = [...initialSizes];
      component.isAuditTrailMaximized = true;

      component.onDragEnd([30, 70]);

      expect(component.originalSplitSizes).toEqual(initialSizes);
    });
  });

  describe('Utility methods', () => {
    it('should return correct TakeoffBottomPanelType enum reference', () => {
      expect(component.takeoffBottomPanelType).toBe(TakeoffBottomPanelType);
    });

    it('should return correct active search panel based on active search toolbar item', () => {
      component.activeSearchToolbarItem = ToolbarOptions.Favorites;
      expect(component.activeSearchPanel).toBe(TakeoffBottomPanelType.Favorites);

      component.activeSearchToolbarItem = ToolbarOptions.AuditTrail;
      expect(component.activeSearchPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });
  });
});
