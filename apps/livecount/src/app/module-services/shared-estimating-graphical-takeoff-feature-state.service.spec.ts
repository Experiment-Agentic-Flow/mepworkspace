import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import {
  CanvasSettings,
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';

describe('SharedEstimatingGraphicalTakeoffFeatureStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let layersFacade: LayersFacade;
  let stylesFacade: StylesFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let drawingsService: DrawingsService;
  let livecountConnectLicenseService: LivecountConnectLicenseService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade, {
      activeDrawingScale$: EMPTY,
      drawingsListFilterText$: EMPTY,
      selectedDrawing$: EMPTY,
      currentActiveDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });

    layersFacade = MockService(LayersFacade, {
      setActiveLayer: () => {},
    });
    spyOnAllFunctions(layersFacade);

    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);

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
      },
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    drawingsService = MockService(DrawingsService);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: EMPTY,
    });
    spyOnAllFunctions(livecountConnectLicenseService);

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
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('setActiveLayer should set active layer via layersFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.setActiveLayer('test');

    expect(layersFacade.setActiveLayer).toHaveBeenCalledWith('test');
  });

  it('setActiveStyle should set active style via stylesFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.setActiveStyle('test');

    expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith('test');
  });

  describe('enableTrimbleConnectProjects$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on what Livecount Connect Service return`, (done) => {
        livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(value);
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        service.enableTrimbleConnectProjects$.pipe(take(1)).subscribe((result) => {
          expect(result).toEqual(value);
          done();
        });
      })
    );
  });

  describe('keyboardShortcuts$', () => {
    it('should emit keyboard shortcuts from user settings', (done) => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({
          keyboardShortcuts: { pan: 'p' } as KeyboardShortcuts,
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
    it('should emit polar settings from canvas user settings', () => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(
        of({
          canvasSettings: {
            polarSettings: { polarCountEnabled: true } as PolarSettings,
          } as CanvasSettings,
        })
      );
      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .polarSettings$.pipe(take(1))
        .subscribe((polarSettings) => {
          expect(polarSettings).toEqual({ polarCountEnabled: true } as PolarSettings);
        });
    });

    it('should emit undefined if canvas user settings are not defined', () => {
      jest.spyOn(sharedUserCompanySettingsApi, 'userCompanySettings$', 'get').mockReturnValue(of({}));

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .polarSettings$.pipe(take(1))
        .subscribe((polarSettings) => {
          expect(polarSettings).toEqual(undefined);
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

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledExactlyOnceWith(searchText);
    });
  });

  describe('getDrawingOverlays', () => {
    it('should call getDrawingOverlays from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.getDrawingOverlays(estimateId);

      expect(drawingsFacade.getDrawingOverlays).toHaveBeenCalled();
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call deleteDrawingOverlay from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.deleteDrawingOverlay(estimateId);

      expect(drawingsFacade.deleteDrawingOverlay).toHaveBeenCalled();
    });
  });

  it('linkAnnotationGroup should use annotationsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.linkAnnotationGroup('test-group-id', 'test-takeoff-id');
    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('test-group-id', 'test-takeoff-id');
  });
});
