import { Component, ElementRef, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffContainerType, TakeoffLayoutMode } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { TakeoffToolbarItemsService } from '../../services/takeoff-toolbar-items.service';
import { AdaptiveLayoutTakeoffContainerComponent } from './adaptive-layout-takeoff-container.component';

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

    TestBed.configureTestingModule({
      declarations: [AdaptiveLayoutTakeoffContainerComponent],
      imports: [MockTakeoffAuditTrailComponent],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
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
  });

  describe('Area collapse and expand functionality', () => {
    it('should set collapsedSize when toolbar reference is available', () => {
      // Arrange
      component.splitConfig.isContainerVisible = true;
      const mockToolbarElement = {
        offsetHeight: 50,
        closest: () => ({
          offsetHeight: 500,
        }),
      } as unknown as HTMLElement;

      component.takeoffToolbarRef = { nativeElement: mockToolbarElement } as ElementRef;

      // Act
      component.collapseTakeoffArea();

      // Assert
      expect(component.splitConfig.collapsedSize).toBe(10);
      expect(component.splitConfig.isContainerVisible).toBe(false);
    });

    it('should call refreshAuditTrail when collapseTakeoffArea is called', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.SplitAuditTrail;
      component.splitViewAuditTrail = new MockTakeoffAuditTrailComponent() as any;

      const mockToolbarElement = {
        offsetHeight: 50,
        closest: () => ({
          offsetHeight: 500,
        }),
      } as unknown as HTMLElement;

      component.takeoffToolbarRef = { nativeElement: mockToolbarElement } as ElementRef;

      // Act
      component.collapseTakeoffArea();

      // Assert
      expect(component.splitViewAuditTrail.refreshAuditTrail).toHaveBeenCalled();
    });

    it('should set isContainerVisible to true when expandTakeoffArea is called', () => {
      // Arrange
      component.splitConfig.isContainerVisible = false;

      // Act
      component.expandTakeoffArea();

      // Assert
      expect(component.splitConfig.isContainerVisible).toBe(true);
    });

    it('should call collapseTakeoffArea when onToggleCollapseButton is called with true', () => {
      // Arrange
      const mockToolbarElement = {
        offsetHeight: 50,
        closest: () => ({
          offsetHeight: 500,
        }),
      } as unknown as HTMLElement;

      component.takeoffToolbarRef = { nativeElement: mockToolbarElement } as ElementRef;
      const spy = jest.spyOn(component, 'collapseTakeoffArea');

      // Act
      component.onToggleCollapseButton(true);

      // Assert
      expect(spy).toHaveBeenCalled();
    });

    it('should call expandTakeoffArea when onToggleCollapseButton is called with false', () => {
      // Arrange
      const spy = jest.spyOn(component, 'expandTakeoffArea');

      // Act
      component.onToggleCollapseButton(false);

      // Assert
      expect(spy).toHaveBeenCalled();
    });
  });
});
