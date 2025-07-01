import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdaptiveTakeoffContainerComponent } from './adaptive-takeoff-container.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule, TRANSLOCO_TRANSPILER, TRANSLOCO_LOADER, TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, of } from 'rxjs';
import { NO_ERRORS_SCHEMA, Signal } from '@angular/core';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';

// Mock TranslocoLoader
class MockTranslocoLoader {
  getTranslation() {
    return of({});
  }
}

// Mock TranslocoService
const mockTranslocoService = {
  translate: (key: string) => key,
  selectTranslate: () => of(''),
  load: () => Promise.resolve(),
  selectTranslation: () => of({}),
  getActiveLang: () => 'en',
  setActiveLang: () => {}
};

enum TakeoffViewType {
  Classic = 'classic',
  Split = 'split'
}

describe('AdaptiveTakeoffContainerComponent', () => {
  let component: AdaptiveTakeoffContainerComponent;
  let fixture: ComponentFixture<AdaptiveTakeoffContainerComponent>;
  let coreTakeoffFacadeMock: Partial<CoreTakeoffFacade>;
  let takeoffSuccessSubject: Subject<any>;

  beforeEach(async () => {
    takeoffSuccessSubject = new Subject();
    
    coreTakeoffFacadeMock = {
      takeoffSuccess$: takeoffSuccessSubject.asObservable(),
      designationsEnabled: (() => true) as unknown as Signal<boolean>
    };

    await TestBed.configureTestingModule({
      declarations: [AdaptiveTakeoffContainerComponent],
      imports: [TranslocoModule],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacadeMock },
        { provide: TRANSLOCO_SCOPE, useValue: { scope: 'estimateTakeoffFeature', alias: 'estimateTakeoffFeature' } },
        { provide: TRANSLOCO_TRANSPILER, useValue: { transpile: (value: string) => value } },
        { provide: TRANSLOCO_LOADER, useClass: MockTranslocoLoader },
        { provide: TranslocoService, useValue: mockTranslocoService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdaptiveTakeoffContainerComponent);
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
    it('should initialize with Classic view when isSplitAuditTrailMode is false', () => {
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      
      expect(component.activeViewType).toBe(TakeoffViewType.Classic);
    });

    it('should set Split view when isSplitAuditTrailMode is true', () => {
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      
      expect(component.activeViewType).toBe(TakeoffViewType.Split);
    });

    it('should automatically switch view when isSplitAuditTrailMode changes', () => {
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      expect(component.activeViewType).toBe(TakeoffViewType.Classic);
      
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      expect(component.activeViewType).toBe(TakeoffViewType.Split);
      
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      expect(component.activeViewType).toBe(TakeoffViewType.Classic);
    });
  });

  describe('Panel management', () => {
    it('should emit the correct panel type when toolbar item changes in classic view', () => {
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      
      component.onClassicToolbarItemChange(ToolbarOptions.AuditTrail);
      
      expect(emitSpy).toHaveBeenCalledWith(TakeoffBottomPanelType.AuditTrail);
    });

    it('should update active search panel when toolbar item changes in split view', () => {
      component.isSplitAuditTrailMode = true;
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

    it('should handle invalid toolbar options gracefully', () => {
      const invalidOption = 'InvalidOption' as ToolbarOptions;
      expect(() => component.mapToolbarOptionToPanelType(invalidOption)).not.toThrow();
    });
  });

  describe('Feature flags and visibility', () => {
    it('should respect HVAC feature flag', () => {
      component.showHvacTakeoff$ = of(false);
      fixture.detectChanges();
      
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.onClassicToolbarItemChange(ToolbarOptions.HVAC);
      
      expect(emitSpy).not.toHaveBeenCalledWith(TakeoffBottomPanelType.HVAC);
    });

    it('should respect Assemblies feature flag', () => {
      component.showAssembliesTakeoff$ = of(false);
      fixture.detectChanges();
      
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.onClassicToolbarItemChange(ToolbarOptions.Assemblies);
      
      expect(emitSpy).not.toHaveBeenCalledWith(TakeoffBottomPanelType.Assemblies);
    });

    it('should respect Recommended feature flag', () => {
      component.showRecommendedTakeoff$ = of(false);
      fixture.detectChanges();
      
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.onClassicToolbarItemChange(ToolbarOptions.Recommended);
      
      expect(emitSpy).not.toHaveBeenCalledWith(TakeoffBottomPanelType.Recommended);
    });
  });

  describe('Designations functionality', () => {
    it('should check designations enabled state', () => {
      expect(component.designationsEnabled()).toBeTruthy();
    });

    it('should handle designations panel type correctly', () => {
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.onClassicToolbarItemChange(ToolbarOptions.Designations);
      
      expect(emitSpy).toHaveBeenCalledWith(TakeoffBottomPanelType.Designations);
    });
  });

  describe('Split view transitions', () => {
    beforeEach(() => {
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
    });

    it('should maintain panel state when switching between views', () => {
      const testPanel = TakeoffBottomPanelType.Favorites;
      component.activeSearchPanel = testPanel;
      
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      
      expect(component.activeSearchPanel).toBe(testPanel);
    });

    it('should reset audit trail maximized state when switching views', () => {
      component.isAuditTrailMaximized = true;
      
      component.isSplitAuditTrailMode = false;
      fixture.detectChanges();
      component.isSplitAuditTrailMode = true;
      fixture.detectChanges();
      
      expect(component.isAuditTrailMaximized).toBeFalsy();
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

    it('should not update originalSplitSizes when onDragEnd is called and maximized', () => {
      const initialSizes = [50, 50];
      const testSizes = [30, 70];
      component.originalSplitSizes = [...initialSizes];
      component.isAuditTrailMaximized = true;
      
      component.onDragEnd(testSizes);
      
      expect(component.originalSplitSizes).toEqual(initialSizes);
    });
  });

  describe('Error handling', () => {
    it('should handle invalid toolbar options gracefully', () => {
      const invalidOption = 'InvalidOption' as ToolbarOptions;
      expect(() => component.mapToolbarOptionToPanelType(invalidOption)).not.toThrow();
    });

    it('should handle undefined panel type gracefully', () => {
      const emitSpy = spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
      component.onClassicToolbarItemChange(undefined as unknown as ToolbarOptions);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
}); 