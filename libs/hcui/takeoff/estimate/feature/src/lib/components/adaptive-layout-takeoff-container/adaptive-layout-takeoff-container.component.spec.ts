import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { AdaptiveLayoutTakeoffContainerComponent } from './adaptive-layout-takeoff-container.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA, Signal, Component } from '@angular/core';
import { TakeoffBottomPanelType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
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
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  beforeEach(() => {
    takeoffSuccessSubject = new Subject<any>();
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffSuccess$: takeoffSuccessSubject.asObservable(),
    });

    TestBed.configureTestingModule({
      declarations: [AdaptiveLayoutTakeoffContainerComponent],
      imports: [MockTakeoffAuditTrailComponent],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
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
