import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLandingPageComponent } from './estimate-landing-page.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal, WritableSignal, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SvgIconRegistryService, SvgLoader } from 'angular-svg-icon';
import { of } from 'rxjs';

describe('EstimateLandingPageComponent', () => {
  let component: EstimateLandingPageComponent;
  let fixture: ComponentFixture<EstimateLandingPageComponent>;
  let mockSelectedEstimateSignal: WritableSignal<any>;
  let mockRouter: jest.Mocked<Router>;
  let mockHasDesignationsPermission: WritableSignal<boolean>;

  beforeEach(async () => {
    mockSelectedEstimateSignal = signal(null);
    mockHasDesignationsPermission = signal(true);

    const mockEstimatesApi = {
      selectedEstimate: mockSelectedEstimateSignal,
    } as unknown as EstimatesApi;

    const mockFeatureFlagsApi = {
      getFlagStatus: jest.fn((flagName: string) => {
        if (flagName === 'TruEst_Designations') {
          return mockHasDesignationsPermission;
        }
        return signal(false);
      }),
    } as unknown as FeatureFlagsApi;

    mockRouter = {
      navigate: jest.fn(),
    } as any;

    const mockSvgLoader = {
      getSvg: () => of('<svg></svg>'),
    } as unknown as SvgLoader;

    await TestBed.configureTestingModule({
      imports: [
        EstimateLandingPageComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SvgIconRegistryService,
        { provide: SvgLoader, useValue: mockSvgLoader },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi },
        { provide: Router, useValue: mockRouter },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateLandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    mockRouter.navigate.mockClear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('EstimatesApi integration', () => {
    it('should inject EstimatesApi via constructor', () => {
      expect(component['estimatesApi']).toBeDefined();
    });

    it('should initialize selectedEstimate from EstimatesApi.selectedEstimate signal', () => {
      expect(component['selectedEstimate']).toBeDefined();
      expect(component['selectedEstimate']).toBe(mockSelectedEstimateSignal);
    });

    it('should compute estimateName as empty string when selectedEstimate is null', () => {
      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName as empty string when selectedEstimate is undefined', () => {
      mockSelectedEstimateSignal.set(undefined as any);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName from selectedEstimate.name when estimate is provided', () => {
      const mockEstimate = { id: '123', name: 'Test Estimate Project' } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('Test Estimate Project');
    });

    it('should compute estimateName as empty string when selectedEstimate has no name property', () => {
      const mockEstimate = { id: '456' } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should compute estimateName as empty string when selectedEstimate.name is null', () => {
      const mockEstimate = { id: '789', name: null } as any;
      mockSelectedEstimateSignal.set(mockEstimate);
      fixture.detectChanges();

      expect(component.estimateName()).toBe('');
    });

    it('should reactively update estimateName when selectedEstimate signal changes', () => {
      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('');

      const estimate1 = { id: '1', name: 'First Estimate' } as any;
      mockSelectedEstimateSignal.set(estimate1);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('First Estimate');

      const estimate2 = { id: '2', name: 'Second Estimate' } as any;
      mockSelectedEstimateSignal.set(estimate2);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('Second Estimate');

      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();
      expect(component.estimateName()).toBe('');
    });

    it('should initialize tiles computed signal with 4 items when user has TruEst_Designations permission', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();

      expect(component.tiles).toBeDefined();
      expect(component.tiles().length).toBe(4);
    });

    it('should initialize tiles computed signal with 3 items when user does not have TruEst_Designations permission', () => {
      mockHasDesignationsPermission.set(false);
      fixture.detectChanges();

      expect(component.tiles).toBeDefined();
      expect(component.tiles().length).toBe(3);
    });

    it('should have correct tile structure for Drawings', () => {
      const drawingsTile = component.tiles()[0];
      expect(drawingsTile.icon).toBe('/assets/images/menu/icon-drawings.svg');
      expect(drawingsTile.titleKey).toBe('estimateLandingPage.tiles.drawings.title');
      expect(drawingsTile.descriptionKey).toBe('estimateLandingPage.tiles.drawings.description');
      expect(drawingsTile.subDescriptionsKeys).toEqual([
        'estimateLandingPage.tiles.drawings.subDescriptions.uploadPdf',
        'estimateLandingPage.tiles.drawings.subDescriptions.versionTracking',
      ]);
      expect(drawingsTile.buttonTextKey).toBe('estimateLandingPage.tiles.drawings.buttonText');
      expect(drawingsTile.action).toBeDefined();
    });

    it('should have correct tile structure for Work Breakdowns', () => {
      const wbsTile = component.tiles()[1];
      expect(wbsTile.icon).toBe('/assets/estimation/images/wbs-outline.svg');
      expect(wbsTile.titleKey).toBe('estimateLandingPage.tiles.workBreakdowns.title');
      expect(wbsTile.descriptionKey).toBe('estimateLandingPage.tiles.workBreakdowns.description');
      expect(wbsTile.subDescriptionsKeys).toEqual([
        'estimateLandingPage.tiles.workBreakdowns.subDescriptions.createStructure',
        'estimateLandingPage.tiles.workBreakdowns.subDescriptions.phaseTracking',
      ]);
      expect(wbsTile.buttonTextKey).toBe('estimateLandingPage.tiles.workBreakdowns.buttonText');
      expect(wbsTile.action).toBeDefined();
    });

    it('should have correct tile structure for Designations when user has permission', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();

      const designationsTile = component.tiles()[2];
      expect(designationsTile.icon).toBe('/assets/images/icon-designations_20.svg');
      expect(designationsTile.titleKey).toBe('estimateLandingPage.tiles.designations.title');
      expect(designationsTile.descriptionKey).toBe('estimateLandingPage.tiles.designations.description');
      expect(designationsTile.subDescriptionsKeys).toEqual([
        'estimateLandingPage.tiles.designations.subDescriptions.detectFromSchedules',
        'estimateLandingPage.tiles.designations.subDescriptions.updatePrices',
      ]);
      expect(designationsTile.buttonTextKey).toBe('estimateLandingPage.tiles.designations.buttonText');
      expect(designationsTile.action).toBeDefined();
    });

    it('should not include Designations tile when user does not have permission', () => {
      mockHasDesignationsPermission.set(false);
      fixture.detectChanges();

      const tiles = component.tiles();
      const hasDesignationsTile = tiles.some(
        (tile) => tile.titleKey === 'estimateLandingPage.tiles.designations.title'
      );
      expect(hasDesignationsTile).toBe(false);
    });

    it('should have correct tile structure for Takeoff when user has Designations permission', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();

      const takeoffTile = component.tiles()[3];
      expect(takeoffTile.icon).toBe('/assets/images/menu/icon-takeoff.svg');
      expect(takeoffTile.titleKey).toBe('estimateLandingPage.tiles.takeoff.title');
      expect(takeoffTile.descriptionKey).toBe('estimateLandingPage.tiles.takeoff.description');
      expect(takeoffTile.subDescriptionsKeys).toEqual([
        'estimateLandingPage.tiles.takeoff.subDescriptions.materialDatabase',
        'estimateLandingPage.tiles.takeoff.subDescriptions.countObjects',
      ]);
      expect(takeoffTile.buttonTextKey).toBe('estimateLandingPage.tiles.takeoff.buttonText');
      expect(takeoffTile.action).toBeDefined();
    });

    it('should have correct tile structure for Takeoff at index 2 when user does not have Designations permission', () => {
      mockHasDesignationsPermission.set(false);
      fixture.detectChanges();

      const takeoffTile = component.tiles()[2];
      expect(takeoffTile.icon).toBe('/assets/images/menu/icon-takeoff.svg');
      expect(takeoffTile.titleKey).toBe('estimateLandingPage.tiles.takeoff.title');
      expect(takeoffTile.descriptionKey).toBe('estimateLandingPage.tiles.takeoff.description');
      expect(takeoffTile.subDescriptionsKeys).toEqual([
        'estimateLandingPage.tiles.takeoff.subDescriptions.materialDatabase',
        'estimateLandingPage.tiles.takeoff.subDescriptions.countObjects',
      ]);
      expect(takeoffTile.buttonTextKey).toBe('estimateLandingPage.tiles.takeoff.buttonText');
      expect(takeoffTile.action).toBeDefined();
    });
  });

  describe('Action Methods', () => {
    it('should navigate to /drawings when onAddDrawings is called', () => {
      component.onAddDrawings();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/drawings']);
    });

    it('should navigate to /estimatewbs when onSetupWorkBreakdowns is called for version 2 estimate', () => {
      mockSelectedEstimateSignal.set({ id: '123', name: 'Test', version: 2 });
      fixture.detectChanges();

      component.onSetupWorkBreakdowns();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/estimatewbs']);
    });

    it('should navigate to /mycontent/companywbs when onSetupWorkBreakdowns is called for non-version 2 estimate', () => {
      mockSelectedEstimateSignal.set({ id: '123', name: 'Test', version: 1 });
      fixture.detectChanges();

      component.onSetupWorkBreakdowns();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/mycontent/companywbs']);
    });

    it('should navigate to /mycontent/companywbs when onSetupWorkBreakdowns is called with null estimate', () => {
      mockSelectedEstimateSignal.set(null);
      fixture.detectChanges();

      component.onSetupWorkBreakdowns();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/mycontent/companywbs']);
    });

    it('should navigate to /designations when onCreateDesignation is called', () => {
      component.onCreateDesignation();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/designations']);
    });

    it('should navigate to /graphical-takeoff when onPerformTakeoff is called', () => {
      component.onPerformTakeoff();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/graphical-takeoff']);
    });
  });

  describe('translateKeys helper method', () => {
    it('should translate an array of keys using the provided translate function', () => {
      const keys = ['key1', 'key2', 'key3'];
      const mockTranslateFn = jest.fn((key: string) => `translated_${key}`);

      const result = component.translateKeys(keys, mockTranslateFn);

      expect(result).toEqual(['translated_key1', 'translated_key2', 'translated_key3']);
      expect(mockTranslateFn).toHaveBeenCalledTimes(3);
      expect(mockTranslateFn).toHaveBeenCalledWith('key1');
      expect(mockTranslateFn).toHaveBeenCalledWith('key2');
      expect(mockTranslateFn).toHaveBeenCalledWith('key3');
    });

    it('should return empty array when given empty array', () => {
      const mockTranslateFn = jest.fn();
      const result = component.translateKeys([], mockTranslateFn);

      expect(result).toEqual([]);
      expect(mockTranslateFn).not.toHaveBeenCalled();
    });
  });

  describe('Tile action arrow functions', () => {
    it('should call onAddDrawings when first tile action arrow function is executed', () => {
      const spy = jest.spyOn(component, 'onAddDrawings');
      component.tiles()[0].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onSetupWorkBreakdowns when second tile action arrow function is executed', () => {
      const spy = jest.spyOn(component, 'onSetupWorkBreakdowns');
      component.tiles()[1].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onCreateDesignation when third tile action arrow function is executed (with permission)', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();

      const spy = jest.spyOn(component, 'onCreateDesignation');
      component.tiles()[2].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onPerformTakeoff when fourth tile action arrow function is executed (with permission)', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();

      const spy = jest.spyOn(component, 'onPerformTakeoff');
      component.tiles()[3].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onPerformTakeoff when third tile action arrow function is executed (without permission)', () => {
      mockHasDesignationsPermission.set(false);
      fixture.detectChanges();

      const spy = jest.spyOn(component, 'onPerformTakeoff');
      component.tiles()[2].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should reactively update tiles when permission changes', () => {
      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();
      expect(component.tiles().length).toBe(4);

      mockHasDesignationsPermission.set(false);
      fixture.detectChanges();
      expect(component.tiles().length).toBe(3);

      mockHasDesignationsPermission.set(true);
      fixture.detectChanges();
      expect(component.tiles().length).toBe(4);
    });
  });
});
