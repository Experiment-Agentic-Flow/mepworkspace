import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateLandingPageComponent } from './estimate-landing-page.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SvgIconRegistryService, SvgLoader } from 'angular-svg-icon';
import { of } from 'rxjs';

describe('EstimateLandingPageComponent', () => {
  let component: EstimateLandingPageComponent;
  let fixture: ComponentFixture<EstimateLandingPageComponent>;

  beforeEach(async () => {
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

  describe('Component Properties', () => {
    it('should initialize estimateName with default value', () => {
      expect(component.estimateName).toBe('2435 Westmoor');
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

  describe('Tile Actions Integration', () => {
    it('should execute onAddDrawings when first tile action is invoked', () => {
      jest.spyOn(component, 'onAddDrawings');
      component.tiles[0].action();
      expect(component.onAddDrawings).toHaveBeenCalled();
    });

    it('should execute onSetupWorkBreakdowns when second tile action is invoked', () => {
      jest.spyOn(component, 'onSetupWorkBreakdowns');
      component.tiles[1].action();
      expect(component.onSetupWorkBreakdowns).toHaveBeenCalled();
    });

    it('should execute onCreateDesignation when third tile action is invoked', () => {
      jest.spyOn(component, 'onCreateDesignation');
      component.tiles[2].action();
      expect(component.onCreateDesignation).toHaveBeenCalled();
    });

    it('should execute onPerformTakeoff when fourth tile action is invoked', () => {
      jest.spyOn(component, 'onPerformTakeoff');
      component.tiles[3].action();
      expect(component.onPerformTakeoff).toHaveBeenCalled();
    });
  });
});
