import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabbedTakeoffContainerComponent } from './tabbed-takeoff-container.component';
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { of, Subject } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { AngularSplitModule } from 'angular-split';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// Import the enum from the component
enum TakeoffViewType {
  Classic = 'classic',
  Split = 'split'
}

// Mock components
@Component({
  selector: 'mep-takeoff-toolbar',
  template: '<div></div>'
})
class MockTakeoffToolbarComponent {
  @Input() showHvacTakeoff: boolean;
  @Input() showAssembliesTakeoff: boolean;
  @Input() showEstimateAssembliesTakeoff: boolean;
  @Input() showRecommendedTakeoff: boolean;
  @Input() showDesignationsTakeoff: boolean;
  @Input() isAddTakeoffDisabled: boolean;
  @Input() activeToolbarItem: any;
  @Input() showNextButton: boolean;
  @Input() nextButtonText: string;
  @Input() allowCombinePrimaryDrawing: boolean;
  @Input() showAuditTrail: boolean;
  @Input() showFavoritesTakeoff: boolean;

  @Output() activeToolbarItemChange = new EventEmitter<any>();
}

@Component({
  selector: 'mep-takeoff-audit-trail',
  template: '<div></div>'
})
class MockTakeoffAuditTrailComponent {
  @Input() hasGraphicalTakeoff: boolean;
  @Output() selectedItemId = new EventEmitter<string>();

  refreshAuditTrail() {}
}

@Component({
  selector: 'mep-favorite-takeoff',
  template: '<div></div>'
})
class MockFavoriteTakeoffComponent {
  @Input() isAutoFittingsEnabled: boolean;
}

@Component({
  selector: 'mep-hvac-takeoff',
  template: '<div></div>'
})
class MockHvacTakeoffComponent {}

@Component({
  selector: 'mep-assembly-takeoff',
  template: '<div></div>'
})
class MockAssemblyTakeoffComponent {}

@Component({
  selector: 'mep-designation-takeoff',
  template: '<div></div>'
})
class MockDesignationTakeoffComponent {}

@Component({
  selector: 'mep-library-takeoff',
  template: '<div></div>'
})
class MockLibraryTakeoffComponent {
  @Input() isAutoFittingsEnabled: boolean;
}

@Component({
  selector: 'mep-custom-items-takeoff-search',
  template: '<div></div>'
})
class MockCustomItemsTakeoffSearchComponent {
  @Input() isAutoFittingsEnabled: boolean;
}

@Component({
  selector: 'mep-estimate-assemblies-takeoff-container',
  template: '<div></div>'
})
class MockEstimateAssembliesTakeoffContainerComponent {}

@Component({
  selector: 'mep-recommended-takeoff',
  template: '<div></div>'
})
class MockRecommendedTakeoffComponent {}

// Mock CoreTakeoffFacade
class MockCoreTakeoffFacade {
  takeoffSuccess$ = new Subject<void>();
  designationsEnabled = signal(true);
  showHvacTakeoff$ = of(true);
  showAssembliesTakeoff$ = of(true);
  showEstimateAssembliesTakeoff$ = of(true);
  showRecommendedTakeoff$ = of(true);
  isAutoFittingsEnabled$ = of(true);
}

describe('TabbedTakeoffContainerComponent', () => {
  let component: TabbedTakeoffContainerComponent;
  let fixture: ComponentFixture<TabbedTakeoffContainerComponent>;
  let mockCoreTakeoffFacade: MockCoreTakeoffFacade;

  beforeEach(async () => {
    mockCoreTakeoffFacade = new MockCoreTakeoffFacade();

    await TestBed.configureTestingModule({
      imports: [
        TranslocoModule,
        AngularSplitModule,
        NoopAnimationsModule
      ],
      declarations: [
        TabbedTakeoffContainerComponent,
        MockTakeoffToolbarComponent,
        MockTakeoffAuditTrailComponent,
        MockFavoriteTakeoffComponent,
        MockHvacTakeoffComponent,
        MockAssemblyTakeoffComponent,
        MockDesignationTakeoffComponent,
        MockLibraryTakeoffComponent,
        MockCustomItemsTakeoffSearchComponent,
        MockEstimateAssembliesTakeoffContainerComponent,
        MockRecommendedTakeoffComponent
      ],
      providers: [
        { provide: CoreTakeoffFacade, useValue: mockCoreTakeoffFacade },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: { scope: 'estimateTakeoffFeature', alias: 'estimateTakeoffFeature' }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TabbedTakeoffContainerComponent);
    component = fixture.componentInstance;
    
    // Set default inputs
    component.activePanel = TakeoffBottomPanelType.Library;
    component.hasGraphicalTakeoff = false;
    component.showHvacTakeoff$ = mockCoreTakeoffFacade.showHvacTakeoff$;
    component.showAssembliesTakeoff$ = mockCoreTakeoffFacade.showAssembliesTakeoff$;
    component.showEstimateAssembliesTakeoff$ = mockCoreTakeoffFacade.showEstimateAssembliesTakeoff$;
    component.showRecommendedTakeoff$ = mockCoreTakeoffFacade.showRecommendedTakeoff$;
    component.designationsEnabled = mockCoreTakeoffFacade.designationsEnabled;
    component.isAutoFittingsEnabled$ = mockCoreTakeoffFacade.isAutoFittingsEnabled$;
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to classic view', () => {
    expect(component.activeViewType).toEqual(TakeoffViewType.Classic);
  });

  it('should change view type when changeViewType is called', () => {
    component.changeViewType(TakeoffViewType.Split);
    expect(component.activeViewType).toEqual(TakeoffViewType.Split);
    
    component.changeViewType(TakeoffViewType.Classic);
    expect(component.activeViewType).toEqual(TakeoffViewType.Classic);
  });

  it('should emit selected item ID when onSelectItemId is called', () => {
    const spy = jest.spyOn(component.selectItemIdFromAuditTrail, 'emit');
    const testId = 'test-id-123';
    
    component.onSelectItemId(testId);
    
    expect(spy).toHaveBeenCalledWith(testId);
  });

  it('should emit toolbar panel type when onClassicToolbarItemChange is called', () => {
    const spy = jest.spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
    
    component.onClassicToolbarItemChange(ToolbarOptions.Search);
    
    expect(spy).toHaveBeenCalledWith(TakeoffBottomPanelType.Library);
  });

  it('should update activeSearchPanel when onSplitViewSearchItemChange is called', () => {
    component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);
    
    expect(component.activeSearchPanel).toEqual(TakeoffBottomPanelType.Favorites);
  });

  it('should map toolbar options to panel types correctly', () => {
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Favorites)).toEqual(TakeoffBottomPanelType.Favorites);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.AuditTrail)).toEqual(TakeoffBottomPanelType.AuditTrail);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.CustomItem)).toEqual(TakeoffBottomPanelType.CustomItem);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Search)).toEqual(TakeoffBottomPanelType.Library);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Assemblies)).toEqual(TakeoffBottomPanelType.Assemblies);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.EstimateAssemblies)).toEqual(TakeoffBottomPanelType.EstimateAssemblies);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.HVAC)).toEqual(TakeoffBottomPanelType.HVAC);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Recommended)).toEqual(TakeoffBottomPanelType.Recommended);
    expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Designations)).toEqual(TakeoffBottomPanelType.Designations);
    expect(component.mapToolbarOptionToPanelType('unknown' as any)).toEqual(TakeoffBottomPanelType.Library);
  });

  describe('Audit trail refresh', () => {
    it('should refresh audit trail when takeoff success event is emitted', () => {
      // Set up the component for split view and mock the audit trail component
      component.changeViewType(TakeoffViewType.Split);
      fixture.detectChanges();
      
      const refreshSpy = jest.spyOn(component, 'refreshAuditTrail');
      
      // Simulate a successful takeoff commit
      mockCoreTakeoffFacade.takeoffSuccess$.next();
      
      expect(refreshSpy).toHaveBeenCalled();
    });
    
    it('should call refreshAuditTrail on the audit trail component if in split view', () => {
      // Set up the component for split view 
      component.changeViewType(TakeoffViewType.Split);
      fixture.detectChanges();
      
      // Mock the splitViewAuditTrail component
      component.splitViewAuditTrail = {
        refreshAuditTrail: jest.fn()
      } as any;
      
      const auditTrailRefreshSpy = jest.spyOn(component.splitViewAuditTrail, 'refreshAuditTrail');
      
      // Call the method
      component.refreshAuditTrail();
      
      expect(auditTrailRefreshSpy).toHaveBeenCalled();
    });
    
    it('should not call refreshAuditTrail on the audit trail component if not in split view', () => {
      // Keep component in classic view
      component.changeViewType(TakeoffViewType.Classic);
      fixture.detectChanges();
      
      // Mock the splitViewAuditTrail component
      component.splitViewAuditTrail = {
        refreshAuditTrail: jest.fn()
      } as any;
      
      const auditTrailRefreshSpy = jest.spyOn(component.splitViewAuditTrail, 'refreshAuditTrail');
      
      // Call the method
      component.refreshAuditTrail();
      
      expect(auditTrailRefreshSpy).not.toHaveBeenCalled();
    });
  });

  describe('Splitter maximize/restore functionality', () => {
    it('should toggle isAuditTrailMaximized flag when toggleAuditTrailMaximize is called', () => {
      // Initial state
      expect(component.isAuditTrailMaximized).toBeFalsy();
      
      // Mock the split instance
      component.splitInstance = {
        setVisibleAreaSizes: jest.fn()
      } as any;
      
      // Toggle to maximized
      component.toggleAuditTrailMaximize();
      expect(component.isAuditTrailMaximized).toBeTruthy();
      
      // Toggle back to normal
      component.toggleAuditTrailMaximize();
      expect(component.isAuditTrailMaximized).toBeFalsy();
    });
    
    it('should set the split sizes to maximized values when maximizing', () => {
      // Mock the split instance
      component.splitInstance = {
        setVisibleAreaSizes: jest.fn()
      } as any;
      const spy = jest.spyOn(component.splitInstance, 'setVisibleAreaSizes');
      
      // Toggle to maximized
      component.toggleAuditTrailMaximize();
      
      expect(spy).toHaveBeenCalledWith(component.maximizedSplitSizes);
    });
    
    it('should set the split sizes to original values when restoring', () => {
      // Set up initial state as maximized
      component.isAuditTrailMaximized = true;
      
      // Set custom original sizes
      component.originalSplitSizes = [40, 60];
      
      // Mock the split instance
      component.splitInstance = {
        setVisibleAreaSizes: jest.fn()
      } as any;
      const spy = jest.spyOn(component.splitInstance, 'setVisibleAreaSizes');
      
      // Toggle to restore
      component.toggleAuditTrailMaximize();
      
      expect(spy).toHaveBeenCalledWith(component.originalSplitSizes);
    });
    
    it('should store the current sizes on drag end if not maximized', () => {
      // Mock drag end event with new sizes
      const testSizes = [30, 70];
      
      // Call onDragEnd
      component.onDragEnd(testSizes);
      
      // Check that original sizes are updated
      expect(component.originalSplitSizes).toEqual(testSizes);
    });
    
    it('should not store the current sizes on drag end if maximized', () => {
      // Set up as maximized
      component.isAuditTrailMaximized = true;
      
      // Set original sizes
      component.originalSplitSizes = [40, 60];
      
      // Mock drag end event with new sizes
      const testSizes = [0, 100];
      
      // Call onDragEnd
      component.onDragEnd(testSizes);
      
      // Original sizes should not be updated
      expect(component.originalSplitSizes).toEqual([40, 60]);
    });
    
    it('should reset maximized state when changing view type', () => {
      // Set up as maximized
      component.isAuditTrailMaximized = true;
      
      // Change view type
      component.changeViewType(TakeoffViewType.Classic);
      
      // Should reset maximized state
      expect(component.isAuditTrailMaximized).toBeFalsy();
    });
  });

  describe('Split Window Mode', () => {
    it('should hide split view tab when not in split window mode', () => {
      // Set component to not in split window mode
      component.isSplitWindowMode = false;
      fixture.detectChanges();
      
      // Get the split view tab buttons
      const tabButtons = fixture.nativeElement.querySelectorAll('.tab-button');
      
      // Only the classic view tab should be visible
      expect(tabButtons.length).toBe(1);
      expect(tabButtons[0].textContent.trim()).toContain('classicView');
    });
    
    it('should prevent changing to split view when not in split window mode', () => {
      // Set component to not in split window mode
      component.isSplitWindowMode = false;
      component.activeViewType = TakeoffViewType.Classic;
      fixture.detectChanges();
      
      // Try to change to split view
      component.changeViewType(TakeoffViewType.Split);
      
      // Should remain in classic view
      expect(component.activeViewType).toEqual(TakeoffViewType.Classic);
    });
    
    it('should show split view tab when in split window mode', () => {
      // Set component to split window mode
      component.isSplitWindowMode = true;
      fixture.detectChanges();
      
      // Get the tab buttons
      const tabButtons = fixture.nativeElement.querySelectorAll('.tab-button');
      
      // Both tabs should be visible
      expect(tabButtons.length).toBe(2);
      expect(tabButtons[0].textContent.trim()).toContain('classicView');
      expect(tabButtons[1].textContent.trim()).toContain('splitView');
    });
    
    it('should allow changing to split view when in split window mode', () => {
      // Set component to split window mode
      component.isSplitWindowMode = true;
      component.activeViewType = TakeoffViewType.Classic;
      fixture.detectChanges();
      
      // Change to split view
      component.changeViewType(TakeoffViewType.Split);
      
      // Should now be in split view
      expect(component.activeViewType).toEqual(TakeoffViewType.Split);
    });
  });
}); 