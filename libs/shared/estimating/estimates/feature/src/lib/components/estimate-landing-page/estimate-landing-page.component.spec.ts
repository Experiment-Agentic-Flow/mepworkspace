import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLandingPageComponent } from './estimate-landing-page.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, WritableSignal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SvgIconRegistryService, SvgLoader } from 'angular-svg-icon';
import { of } from 'rxjs';

describe('EstimateLandingPageComponent', () => {
  let component: EstimateLandingPageComponent;
  let fixture: ComponentFixture<EstimateLandingPageComponent>;
  let mockSelectedEstimateSignal: WritableSignal<any>;

  beforeEach(async () => {
    mockSelectedEstimateSignal = signal(null);

    const mockEstimatesApi = {
      selectedEstimate: mockSelectedEstimateSignal,
    } as unknown as EstimatesApi;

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
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateLandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('EstimatesApi integration (lines 14-19)', () => {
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

    it('should initialize tiles array with 4 items', () => {
      expect(component.tiles).toBeDefined();
      expect(component.tiles.length).toBe(4);
    });

    it('should have correct tile structure for Drawings', () => {
      const drawingsTile = component.tiles[0];
      expect(drawingsTile.icon).toBe('/assets/images/menu/icon-drawings.svg');
      expect(drawingsTile.title).toBe('Drawings');
      expect(drawingsTile.description).toBe('Import and manage your construction drawings with precision and ease.');
      expect(drawingsTile.subDescriptions).toEqual(['Upload PDF files', 'Document version tracking']);
      expect(drawingsTile.buttonText).toBe('Add drawings');
      expect(drawingsTile.action).toBeDefined();
    });

    it('should have correct tile structure for Work Breakdowns', () => {
      const wbsTile = component.tiles[1];
      expect(wbsTile.icon).toBe('/assets/estimation/images/wbs-outline.svg');
      expect(wbsTile.title).toBe('Work Breakdowns');
      expect(wbsTile.description).toBe('Organize your project into phases and manageable work segments.');
      expect(wbsTile.subDescriptions).toEqual(['Create estimate level work structures', 'Phase and milestone tracking']);
      expect(wbsTile.buttonText).toBe('Set up work breakdowns');
      expect(wbsTile.action).toBeDefined();
    });

    it('should have correct tile structure for Designations', () => {
      const designationsTile = component.tiles[2];
      expect(designationsTile.icon).toBe('/assets/images/icon-designations_20.svg');
      expect(designationsTile.title).toBe('Designations');
      expect(designationsTile.description).toBe('Designate speciality items that are associated with the group.');
      expect(designationsTile.subDescriptions).toEqual(['Detect designations from schedules', 'Update prices with vendor quotes']);
      expect(designationsTile.buttonText).toBe('Create designation');
      expect(designationsTile.action).toBeDefined();
    });

    it('should have correct tile structure for Takeoff', () => {
      const takeoffTile = component.tiles[3];
      expect(takeoffTile.icon).toBe('/assets/images/menu/icon-takeoff.svg');
      expect(takeoffTile.title).toBe('Takeoff');
      expect(takeoffTile.description).toBe('Measure and quantify materials directly from your drawings.');
      expect(takeoffTile.subDescriptions).toEqual(['Count objects and components', 'Integrated material database']);
      expect(takeoffTile.buttonText).toBe('Perform takeoff');
      expect(takeoffTile.action).toBeDefined();
    });
  });

  describe('Action Methods', () => {
    it('should call onAddDrawings when drawings tile action is triggered', () => {
      jest.spyOn(console, 'log');
      component.onAddDrawings();
      expect(console.log).toHaveBeenCalledWith('Add drawings clicked');
    });

    it('should call onSetupWorkBreakdowns when work breakdowns tile action is triggered', () => {
      jest.spyOn(console, 'log');
      component.onSetupWorkBreakdowns();
      expect(console.log).toHaveBeenCalledWith('Setup work breakdowns clicked');
    });

    it('should call onCreateDesignation when designation tile action is triggered', () => {
      jest.spyOn(console, 'log');
      component.onCreateDesignation();
      expect(console.log).toHaveBeenCalledWith('Create designation clicked');
    });

    it('should call onPerformTakeoff when takeoff tile action is triggered', () => {
      jest.spyOn(console, 'log');
      component.onPerformTakeoff();
      expect(console.log).toHaveBeenCalledWith('Perform takeoff clicked');
    });
  });

  describe('Tile action arrow functions', () => {
    it('should call onAddDrawings when first tile action arrow function is executed (line 28)', () => {
      const spy = jest.spyOn(component, 'onAddDrawings');
      component.tiles[0].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onSetupWorkBreakdowns when second tile action arrow function is executed (line 36)', () => {
      const spy = jest.spyOn(component, 'onSetupWorkBreakdowns');
      component.tiles[1].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onCreateDesignation when third tile action arrow function is executed (line 44)', () => {
      const spy = jest.spyOn(component, 'onCreateDesignation');
      component.tiles[2].action();
      expect(spy).toHaveBeenCalled();
    });

    it('should call onPerformTakeoff when fourth tile action arrow function is executed (line 52)', () => {
      const spy = jest.spyOn(component, 'onPerformTakeoff');
      component.tiles[3].action();
      expect(spy).toHaveBeenCalled();
    });
  });
});
