import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ToolbarButtonsConfig } from './toolbar-buttons.config';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('ToolbarButtonsConfig', () => {
  let autocountApi: AutocountApi;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      get activeContext$() {
        return of({
          type: AutocountContextType.None,
        } as AutocountContext);
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      activeDrawingScale$: of(undefined),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isDigitalDrawingLoaded$: of(false),
      canvasTool$: EMPTY,
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    TestBed.configureTestingModule({
      providers: [
        ToolbarButtonsConfig,
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  it('should create an instance', () => {
    const config = TestBed.inject(ToolbarButtonsConfig);
    expect(config).toBeTruthy();
  });

  describe('rectangularWorkspace', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.rectangleWorkspace');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/rectangular-workspace.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when loadedDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and loadedDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle rectangularWorkspace canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.rectangularWorkspace,
      });
    });

    it('should be active when canvas tool is rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.rectangularWorkspace });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.rectangularWorkspace.dataTestId).toBe('canvasRectangleWorkspace');
    });
  });

  describe('polygonWorkspace', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.polygonWorkspace');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.polygonWorkspace.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/polygon-workspace.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when loadedDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and loadedDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle polygonWorkspace canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.polygonWorkspace,
      });
    });

    it('should be active when canvas tool is polygonWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.polygonWorkspace });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not polygonWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.polygonWorkspace.dataTestId).toBe('canvasPolygonWorkspace');
    });
  });
});
