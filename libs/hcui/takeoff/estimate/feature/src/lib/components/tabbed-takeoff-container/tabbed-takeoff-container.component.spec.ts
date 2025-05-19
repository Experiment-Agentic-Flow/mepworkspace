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
import { NO_ERRORS_SCHEMA, Signal } from '@angular/core';
import { TranslationFakeLoader } from '@ngneat/transloco-testing';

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

/**
 * @deprecated This component is being replaced by AdaptiveTakeoffContainerComponent.
 * Tests are maintained for backward compatibility until the component is fully removed.
 */
describe('TabbedTakeoffContainerComponent (Legacy)', () => {
  let component: TabbedTakeoffContainerComponent;
  let fixture: ComponentFixture<TabbedTakeoffContainerComponent>;
  let coreTakeoffFacadeMock: Partial<CoreTakeoffFacade>;
  let takeoffSuccessSubject: Subject<any>;

  beforeEach(async () => {
    takeoffSuccessSubject = new Subject();
    
    coreTakeoffFacadeMock = {
      takeoffSuccess$: takeoffSuccessSubject.asObservable(),
      designationsEnabled: (() => true) as unknown as Signal<boolean>
    };

    await TestBed.configureTestingModule({
      declarations: [TabbedTakeoffContainerComponent],
      imports: [
        TranslocoModule
      ],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacadeMock },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: { scope: 'estimateTakeoffFeature', alias: 'estimateTakeoffFeature' }
        }
      ],
      schemas: [NO_ERRORS_SCHEMA] // Ignore unknown elements like mep-takeoff-toolbar
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabbedTakeoffContainerComponent);
    component = fixture.componentInstance;
    
    // Mock the observables
    component.showHvacTakeoff$ = of(true);
    component.showAssembliesTakeoff$ = of(true);
    component.showEstimateAssembliesTakeoff$ = of(true);
    component.showRecommendedTakeoff$ = of(true);
    component.isAutoFittingsEnabled$ = of(true);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('View type selection', () => {
    it('should automatically set view type based on isSplitWindowMode', () => {
      // Initialize with classic view
      component.isSplitWindowMode = false;
      fixture.detectChanges();
      expect(component.activeViewType).toBe('classic');
      
      // Switch to split view when split window mode enabled
      component.isSplitWindowMode = true;
      fixture.detectChanges();
      expect(component.activeViewType).toBe('split');
      
      // Switch back to classic when split window mode disabled
      component.isSplitWindowMode = false;
      fixture.detectChanges();
      expect(component.activeViewType).toBe('classic');
    });
  });

  describe('Panel management', () => {
    it('should emit the correct panel type when toolbar item changes in classic view', () => {
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      
      component.onClassicToolbarItemChange(ToolbarOptions.AuditTrail);
      
      expect(emitSpy).toHaveBeenCalledWith(TakeoffBottomPanelType.AuditTrail);
    });

    it('should update active search panel when toolbar item changes in split view', () => {
      component.isSplitWindowMode = true;
      fixture.detectChanges();
      
      component.onSplitViewSearchItemChange(ToolbarOptions.Favorites);
      
      expect(component.activeSearchPanel).toBe(TakeoffBottomPanelType.Favorites);
    });

    it('should correctly map toolbar options to panel types', () => {
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Favorites)).toBe(TakeoffBottomPanelType.Favorites);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.AuditTrail)).toBe(TakeoffBottomPanelType.AuditTrail);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.CustomItem)).toBe(TakeoffBottomPanelType.CustomItem);
      expect(component.mapToolbarOptionToPanelType(ToolbarOptions.Search)).toBe(TakeoffBottomPanelType.Library);
    });
  });

  describe('Audit trail functionality', () => {
    it('should emit selected item ID when onSelectItemId is called', () => {
      const emitSpy = spyOn(component.selectItemIdFromAuditTrail, 'emit');
      const testId = 'test-id-123';
      
      component.onSelectItemId(testId);
      
      expect(emitSpy).toHaveBeenCalledWith(testId);
    });

    it('should try to refresh audit trail when takeoff success event occurs', () => {
      const refreshSpy = spyOn(component, 'refreshAuditTrail');
      
      takeoffSuccessSubject.next({});
      
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('Split view gutter functionality', () => {
    it('should toggle audit trail maximized state when toggleAuditTrailMaximize is called', () => {
      expect(component.isAuditTrailMaximized).toBeFalsy();
      
      component.toggleAuditTrailMaximize();
      
      expect(component.isAuditTrailMaximized).toBeTruthy();
      
      component.toggleAuditTrailMaximize();
      
      expect(component.isAuditTrailMaximized).toBeFalsy();
    });

    it('should call toggleAuditTrailMaximize when onGutterDblClick is called', () => {
      const toggleSpy = spyOn(component, 'toggleAuditTrailMaximize');
      
      component.onGutterDblClick();
      
      expect(toggleSpy).toHaveBeenCalled();
    });

    it('should update originalSplitSizes when onDragEnd is called and not maximized', () => {
      const testSizes = [30, 70];
      component.isAuditTrailMaximized = false;
      
      component.onDragEnd(testSizes);
      
      expect(component.originalSplitSizes).toEqual(testSizes);
    });
  });
}); 