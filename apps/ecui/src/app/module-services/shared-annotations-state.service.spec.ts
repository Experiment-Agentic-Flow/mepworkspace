import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedUserCompanySettingsFacade } from '@hcworkspace/shared/estimating/user-company-settings/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { signal } from '@angular/core';

describe('SharedAnnotationStateService', () => {
  let viewsFacade: ViewsFacade;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;

  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  const estimatesFacadeStub = {
    selectedEstimateId$: of('id'),
    isMetric$: of(),
  };

  const drawingFacadeStub = {
    loaded$: of(),
    selectedDrawing$: of(),
    isDigitalDrawing$: of(),
    activeDrawingScale$: of(),
    allCalibratedDrawingScales$: of(),
    selectedId$: of(),
    allDrawingScales$: of(),
    selectedScaleId$: of(),
    selectedScale$: of(),
    suggestedScale$: of(),
    allActiveDrawings$: of(),
    allLayers$: of(),
    selectedDrawingIds$: of(),
    drawingsListFilterText$: of(),
    loadAll() {},
    selectDrawing() {},
    clearSelectedDrawing() {},
    editDrawingOrder() {},
    editDrawingRotation() {},
    editDrawingScale() {},
    saveCalibratedDrawingScale() {},
    uploadDrawingBatch() {},
    queryDrawings() {},
    setSelectedDrawingIds() {},
    clearSelectedDrawingIds() {},
    createDrawingVersion() {},
    saveDrawingOverlay() {},
    getDrawingOverlays() {},
    deleteDrawingOverlay() {},
    downloadDrawingOverlay() {},
    replaceDrawingOverlay() {},
  };

  const scalesFacadeStub = {
    scales$: of(),
  };

  const layersFacadeStub = {
    layers$: of(),
  };

  const drawingsService = {
    getDrawingsForEstimate() {},
  };

  const sharedUserCompanySettingsFacade = {
    userCompanySettings$: of(),
  };

  beforeEach(() => {
    // Jasmine automatically resets spies between tests; Jest does not
    jest.restoreAllMocks();
    viewsFacade = MockService(ViewsFacade);
    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get userCompanySettings$() {
        return of();
      },
      get userCompanySettings() {
        return signal({});
      },
    });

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
        SharedAnnotationStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        {
          provide: SharedUserCompanySettingsFacade,
          useFactory: () => sharedUserCompanySettingsFacade,
        },
        {
          provide: SharedUserCompanySettingsApi,
          useValue: sharedUserCompanySettingsApi,
        },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: DrawingsService, useFactory: () => drawingsService },
        { provide: ViewsFacade, useFactory: () => viewsFacade },
        { provide: AnnotationsFacade, useFactory: () => MockService(AnnotationsFacade) },
      ],
    });
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const subject = TestBed.inject(SharedAnnotationStateService);
      expect(subject).toBeTruthy();
    });
  });

  describe('setScaleOnDrawing', () => {
    it('should call drawingsFacade.editDrawingScale with correct args when scale and active drawing are truthy', () => {
      const facade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const editDrawingScaleSpy = jest.spyOn(facade, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' } as Scale, 'activeDrawScaleId');
    });

    it('should not call drawingsFacade.editDrawingScale when scale is falsy and activeDrawing is truthy', () => {
      const facade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const editDrawingScaleSpy = jest.spyOn(facade, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  describe('selectDrawing', () => {
    it('should call selectDrawing on the drawingsFacade with the correct drawingId when selectDrawing is called', () => {
      const facade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const facadeSpy = jest.spyOn(facade, 'selectDrawing');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.selectDrawing('test');

      expect(facadeSpy).toHaveBeenCalledWith('test');
    });
  });

  describe('saveCalibratedDrawingScale', () => {
    it('should call saveCalibratedDrawingScale on the drawingsFacade with the correct scale when saveCalibratedDrawingScale is called', () => {
      const facade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const facadeSpy = jest.spyOn(facade, 'saveCalibratedDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);
      const calibratedScale = <any>{ id: 'scaleId', name: 'myScale' };

      subject.saveCalibratedDrawingScale(calibratedScale);

      expect(facadeSpy).toHaveBeenCalledWith(calibratedScale);
    });
  });

  describe('loadViewsForEstimate', () => {
    it('Should call viewsFacade.loadViewsForEstimate', () => {
      const viewsFacade = TestBed.inject(ViewsFacade) as ViewsFacade;
      jest.spyOn(viewsFacade, 'loadViewsForEstimate');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.loadViewsForEstimate('est_123');

      expect(viewsFacade.loadViewsForEstimate).toHaveBeenCalledWith('est_123');
    });
  });

  describe('getDrawingsForEstimate', () => {
    it('should call getDrawingsForEstimate on drawingsService with the correct estimateId when getDrawingsForEstimate is called', () => {
      const drawingsServiceDep = TestBed.inject(DrawingsService) as DrawingsService;
      const drawingsServiceSpy = jest.spyOn(drawingsServiceDep, 'getDrawingsForEstimate').mockReturnValue(of([]));
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.getDrawingsForEstimate('drawing1');

      expect(drawingsServiceSpy).toHaveBeenCalledWith('drawing1');
    });
  });

  describe('selectedEstimate$', () => {
    it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
      const estimate: MEPEstimateDto = <any>{
        id: 'id',
        name: 'name',
      };
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimate$ = of(estimate);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emit = [];
      subject.selectedEstimate$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(estimate);
    });
  });

  describe('updateCurrentAdderOrElevationValue', () => {
    it('should call updateCurrentAdderOrElevationValue on annotationsFacade with the correct value when updateCurrentAdderOrElevationValue is called', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
      jest.spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.updateCurrentAdderOrElevationValue(123);

      expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledWith(123);
    });
  });

  describe('currentAdderOrElevationValue$', () => {
    it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.currentAdderOrElevationValue$ = of(456);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emit = [];
      subject.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(456);
    });
  });

  describe('drawingsListFilterText$', () => {
    it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingsListFilterText$ = of(searchText);
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.drawingsListFilterText$.subscribe((text) => {
        expect(text).toEqual(searchText);
        done();
      });
    });
  });
});
