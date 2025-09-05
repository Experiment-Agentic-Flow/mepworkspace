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
import { IOutputData } from 'angular-split';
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
  });

  describe('Area collapse and expand functionality', () => {
    it('should set collapsedSize when toolbar reference is available', () => {
      // Arrange
      const mockSplitConfig = { isContainerVisible: true, size: 50 };
      component['splitConfig'].set(mockSplitConfig);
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
      expect(component.collapsedSize).toBe(10);
      expect(component['splitConfig']().isContainerVisible).toBe(false);
    });

    it('should call refreshGridWithoutDataReload when collapseTakeoffArea is called in split audit trail mode', () => {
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
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });

    it('should not call refreshGridWithoutDataReload when collapseTakeoffArea is called in standard mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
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
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).not.toHaveBeenCalled();
    });

    it('should set isContainerVisible to true when expandTakeoffArea is called', () => {
      // Arrange
      const mockSplitConfig = { isContainerVisible: false, size: 50 };
      component['splitConfig'].set(mockSplitConfig);

      // Act
      component.expandTakeoffArea();

      // Assert
      expect(component['splitConfig']().isContainerVisible).toBe(true);
    });
  });
  describe('OnDragEnd functionality', () => {
    it('should update splitConfig and save to localStorage and set isContainerVisible on true when onDragEnd is called', () => {
      const mockSizes = { sizes: [25, 75] } as IOutputData;
      jest.spyOn(localStorageService, 'set');

      component.onDragEnd(mockSizes);

      expect(component['splitConfig']().size).toBe(25);
      expect(localStorageService.set).toHaveBeenCalledWith(
        component.takeoffContainersStorageKey,
        component['splitConfig']()
      );
      expect(component['splitConfig']().isContainerVisible).toBe(true);
    });

    it('should trigger grid refresh when drag ends in split audit trail mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.SplitAuditTrail;
      const mockSizes = { sizes: [25, 75] } as IOutputData;

      // Act
      component.onDragEnd(mockSizes);

      // Assert
      expect(gridRefreshService.triggerGridRefreshWithoutDataReload).toHaveBeenCalled();
    });

    it('should not trigger grid refresh when drag ends in standard mode', () => {
      // Arrange
      component.activeTakeoffLayoutMode = TakeoffLayoutMode.Standard;
      const mockSizes = { sizes: [25, 75] } as IOutputData;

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

      expect(component['splitConfig']()).toEqual({
        isContainerVisible: true,
        size: 50, // DEFAULT_AREA_SIZE
      });
    });

    it('should use values from localStorage when localStorage has value', () => {
      jest.spyOn(localStorageService, 'get').mockReturnValue({
        isContainerVisible: true,
        size: 150,
      });
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;

      expect(component['splitConfig']()).toEqual({
        isContainerVisible: true,
        size: 150,
      });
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
      component['splitConfig'].set({
        isContainerVisible: true,
        size: 1000,
      });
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
      expect(localStorageService.set).toHaveBeenCalled();
    }));

    it('should trigger expandTakeoffArea when isTakeoffContainerCollapsed is false', fakeAsync(() => {
      fixture = TestBed.createComponent(AdaptiveLayoutTakeoffContainerComponent);
      component = fixture.componentInstance;
      // Set up the initial state
      const mockToolbarElement = {
        offsetHeight: 50,
        closest: () => ({
          offsetHeight: 500,
        }),
      } as unknown as HTMLElement;
      component.takeoffToolbarRef = { nativeElement: mockToolbarElement } as ElementRef;
      component.isTakeoffContainerCollapsed.set(true);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      const collapseSpy = jest.spyOn(component, 'collapseTakeoffArea').mockImplementation(() => {});
      const expandSpy = jest.spyOn(component, 'expandTakeoffArea').mockImplementation(() => {});
      jest.spyOn(localStorageService, 'set');
      // Trigger the effect by setting isTakeoffContainerCollapsed
      component.isTakeoffContainerCollapsed.set(false);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      expect(collapseSpy).not.toHaveBeenCalled();
      expect(expandSpy).toHaveBeenCalled();
      expect(localStorageService.set).toHaveBeenCalled();
    }));
  });

  describe('Canvas and bottomPanelSize calculations', () => {
    it('should set canvasSize and calculate bottomPanelSize correctly when container is visible', () => {
      // Arrange
      component['splitConfig'].set({
        isContainerVisible: true,
        size: 60,
      });

      // Force the effect to run
      fixture.detectChanges();

      // Act & Assert
      expect(component.canvasSize()).toBe(60);
      expect(component.bottomPanelSize()).toBe(40); // 100 - 60 = 40
    });

    it('should set canvasSize and calculate bottomPanelSize correctly when container is not visible', fakeAsync(() => {
      // Arrange
      const mockSplitConfig = { isContainerVisible: true, size: 50 };
      component['splitConfig'].set(mockSplitConfig);
      const mockToolbarElement = {
        offsetHeight: 50,
        closest: () => ({
          offsetHeight: 500,
        }),
      } as unknown as HTMLElement;
      component.takeoffToolbarRef = { nativeElement: mockToolbarElement } as ElementRef;

      // Act
      component.isTakeoffContainerCollapsed.set(true);
      fixture.detectChanges();
      tick(100); // Allow any async operations to complete

      // Assert
      expect(component.collapsedSize).toBe(10);
      expect(component.canvasSize()).toBe(10);
      expect(component.bottomPanelSize()).toBe(90); // 100 - 10 = 90
    }));
  });
});
