import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PerformanceSettings,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';

describe('SharedEstimatingGraphicalTakeoffFeatureStateService', () => {
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let layersFacade: LayersFacade;
  let stylesFacade: StylesFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let drawingsService: DrawingsService;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade, {
      activeDrawingScale$: EMPTY,
      drawingsListFilterText$: EMPTY,
      selectedDrawing$: EMPTY,
      currentActiveDrawings$: EMPTY,
    });
    jest.spyOn(drawingsFacade, 'setDrawingsListFilterText');
    jest.spyOn(drawingsFacade, 'getDrawingOverlays');
    jest.spyOn(drawingsFacade, 'deleteDrawingOverlay');

    estimatesFacade = MockService(EstimatesFacade);

    layersFacade = MockService(LayersFacade, {
      setActiveLayer: () => {},
    });
    jest.spyOn(layersFacade, 'setActiveLayer');

    stylesFacade = MockService(StylesFacade);
    jest.spyOn(stylesFacade, 'setActiveStyle');

    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get userCompanySettings$() {
        return of();
      },
      get userCompanySettings() {
        return signal({});
      },
      get canvasSettings$() {
        return of();
      }
    });

    drawingsService = MockService(DrawingsService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: SharedUserCompanySettingsApi,
          useValue: sharedUserCompanySettingsApi,
        },
        { provide: DrawingsService, useValue: drawingsService },
      ],
    });
  });

  describe('service creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
      expect(service).toBeTruthy();
    });
  });

  describe('setActiveLayer', () => {
    it('should set active layer via layersFacade', () => {
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setActiveLayer('test');

      expect(layersFacade.setActiveLayer).toHaveBeenCalledWith('test');
    });
  });

  describe('setActiveStyle', () => {
    it('should set active style via stylesFacade', () => {
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setActiveStyle('test');

      expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith('test');
    });
  });

  describe('enableTrimbleConnectProjects$', () => {
    it('should always be false', (done) => {
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
      service.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((value) => {
        expect(value).toBe(false);
        done();
      });
    });
  });

  describe('keyboardShortcuts$', () => {
    it('should emit keyboard shortcuts from user settings', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({
          keyboardShortcuts: { pan: 'p' } as KeyboardShortcuts,
          canvasSettings: {} as CanvasSettings,
          performanceSettings: {} as PerformanceSettings,
        })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual({ pan: 'p' } as KeyboardShortcuts);
          done();
        });
    });

    it('should emit undefined if user settings are not defined', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(of(undefined));

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual(undefined);
          done();
        });
    });
  });

  describe('polarSettings$', () => {
    it('should emit polar settings from canvas user settings', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({
          canvasSettings: {
            polarSettings: { polarCountEnabled: true } as PolarSettings,
          } as CanvasSettings,
          keyboardShortcuts: {} as KeyboardShortcuts,
          performanceSettings: {} as PerformanceSettings,
        })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .polarSettings$.pipe(take(1))
        .subscribe((polarSettings) => {
          expect(polarSettings).toEqual({ polarCountEnabled: true } as PolarSettings);
          done();
        });
    });
  });

  describe('currentActiveDrawings$', () => {
    it('should emit current drawings', (done) => {
      drawingsFacade.currentActiveDrawings$ = of(<Drawing[]>[{ id: 'drawing-id-1' }]);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .currentActiveDrawings$.pipe(take(1))
        .subscribe((currentActiveDrawings) => {
          expect(currentActiveDrawings).toEqual(<Drawing[]>[{ id: 'drawing-id-1' }]);
          done();
        });
    });
  });

  describe('drawingsListFilterText$', () => {
    it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingsListFilterText$ = of(searchText);
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.drawingsListFilterText$.subscribe((text) => {
        expect(text).toEqual(searchText);
        done();
      });
    });
  });

 describe('showSegmentLength$', () => {
    it('should emit showAlways when canvasSettings showSegmentLength is SegmentLengths.showAlways', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showSegmentLength: SegmentLengths.showAlways } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(SegmentLengths.showAlways);
          done();
        });
    });

    it('should emit showWhenSelected when canvasSettings showSegmentLength is SegmentLengths.showWhenSelected', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showSegmentLength: SegmentLengths.showWhenSelected } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(SegmentLengths.showWhenSelected);
          done();
        });
    });

    it('should emit showNever when canvasSettings showSegmentLength is SegmentLengths.showNever', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showSegmentLength: SegmentLengths.showNever } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(SegmentLengths.showNever);
          done();
        });
    });

    it('should emit undefined when canvasSettings does not contain showSegmentLength', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: {} as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toBeUndefined();
          done();
        });
    });
  });

  describe('showVerticalLength$', () => {
    it('should emit showAlways when canvasSettings showVerticalLength is VerticalLengths.showAlways', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showVerticalLength: VerticalLengths.showAlways } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showVerticalLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(VerticalLengths.showAlways);
          done();
        });
    });

    it('should emit showWhenSelected when canvasSettings showVerticalLength is VerticalLengths.showWhenSelected', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showVerticalLength: VerticalLengths.showWhenSelected } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showVerticalLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(VerticalLengths.showWhenSelected);
          done();
        });
    });

    it('should emit showNever when canvasSettings showVerticalLength is VerticalLengths.showNever', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: { showVerticalLength: VerticalLengths.showNever } as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showVerticalLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toEqual(VerticalLengths.showNever);
          done();
        });
    });

    it('should emit undefined when canvasSettings does not contain showVerticalLength', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({ canvasSettings: {} as CanvasSettings })
      );

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showVerticalLength$.pipe(take(1))
        .subscribe((value) => {
          expect(value).toBeUndefined();
          done();
        });
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should call setDrawingsListFilterText from DrawingsFacade', () => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setDrawingsListFilterText(searchText);

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledWith(searchText);
    });
  });

  describe('getDrawingOverlays', () => {
    it('should call getDrawingOverlays on DrawingsFacade with the provided estimateId', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.getDrawingOverlays(estimateId);

      expect(drawingsFacade.getDrawingOverlays).toHaveBeenCalledWith(estimateId);
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call deleteDrawingOverlay on DrawingsFacade with the provided drawingOverlayId', () => {
      const drawingOverlayId = 'overlayId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.deleteDrawingOverlay(drawingOverlayId);

      expect(drawingsFacade.deleteDrawingOverlay).toHaveBeenCalledWith(drawingOverlayId);
    });
  });

  describe('linkAnnotationGroup', () => {
    it('should throw a not implemented error when called', () => {
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      expect(() => subject.linkAnnotationGroup()).toThrow('linkAnnotationGroup is not implemented');
    });
  });
});
