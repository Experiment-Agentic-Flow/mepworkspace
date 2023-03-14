import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { SharedDrawingsStateService } from './shared-drawings-state.service';

describe('SharedDrawingsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
    token$: of(),
    clearSession() {},
  };

  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of(),
    isMetric$: of(),
    editEstimate() {},
    loadEstimate() {},
    selectPhysicalDrawing() {},
  };

  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useValue: {} },
        { provide: GraphicalTakeoffFacade, useValue: {} },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  describe('canDeleteDrawing', () => {
    it('should pass for all drawingid', () => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(subject.canDeleteDrawing).toBeTruthy();
    });
  });

  describe('multiSelection and reOrdering', () => {
    it('enableMultiSelection$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(true);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableMultiSelection$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(false);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });

    it('enableReordering$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(true);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableReordering$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(false);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });
  });

  describe('enableNewDrawingList$', () => {
    it('should return true by default', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });
  });

  it('Should call annotationsFacade.updateAnnotationsScale ', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.updateAnnotationsScale = () => {};

    const updateAnnotationsScaleSpy = spyOn(annotationsFacadeStub, 'updateAnnotationsScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateAnnotationsScale('ScaleId', scaleMultiplierRatio);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const graphicalTakeoffFacadeStub = TestBed.inject(GraphicalTakeoffFacade) as GraphicalTakeoffFacade;
    graphicalTakeoffFacadeStub.updateScale = () => {};

    const updateEstimateItmesSpy = spyOn(graphicalTakeoffFacadeStub, 'updateScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333;
    subject.updateEstimateItemsScale('ScaleId', scaleMultiplierRatio);

    expect(updateEstimateItmesSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('should clear auth session when we call clearSession()', () => {
    const mepAuthenticateFacadeStub = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacadeStub.clearSession = () => {};

    const clearSessionSpy = spyOn(mepAuthenticateFacadeStub, 'clearSession');
    const subject = TestBed.inject(SharedDrawingsStateService);

    subject.clearSession();

    expect(clearSessionSpy).toHaveBeenCalled();
  });

  it('accessToken$ should return auth access token', () => {
    const result = [];
    const testToken = 'test-token';
    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.accessToken$ = of(testToken);

    subject.accessToken$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(testToken);
  });

  it('selectedEstimateId$ should return selected estimate id', () => {
    const emits = [];
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('Estimate Id 1');

    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.selectedEstimateId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Estimate Id 1');
  });

  describe('setProjectOnEstimateRoute', () => {
    [null, 'set-project'].forEach((value) => {
      it(`should return ${value} if ${value ? 'has' : 'has NOT'} redirect route to set project page`, () => {
        const subject = TestBed.inject(SharedDrawingsStateService);
        subject.setProjectOnEstimateRoute = value;

        expect(subject.setProjectOnEstimateRoute).toEqual(value);
      });
    });
  });

  it('should saveEstimate', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const editEstimateSpy = spyOn(estimatesFacade, 'editEstimate');

    const subject = TestBed.inject(SharedDrawingsStateService);

    const estimate = <any>{};

    subject.saveEstimate(estimate);

    expect(editEstimateSpy).toHaveBeenCalledWith(estimate);
  });

  it('should loadEstimate', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const loadEstimateSpy = spyOn(estimatesFacade, 'loadEstimate');

    const subject = TestBed.inject(SharedDrawingsStateService);

    const id = 'id';

    subject.loadEstimate(id);

    expect(loadEstimateSpy).toHaveBeenCalledWith(id);
  });

  it('should selectPhysicalDrawing', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const selectPhysicalDrawingSpy = spyOn(estimatesFacade, 'selectPhysicalDrawing');

    const subject = TestBed.inject(SharedDrawingsStateService);

    const drawingId = 'drawingId';

    subject.selectPhysicalDrawing(drawingId);

    expect(selectPhysicalDrawingSpy).toHaveBeenCalledWith(drawingId);
  });

  describe('isometricScale$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_IsometricScale: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.isometricScale$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDetachedWindows$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DetachedWindows: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.enableDetachedWindows$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('drawingExportDisabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingExport: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.drawingExportDisabled$).toBeObservable(hot('a', { a: !value }));
      })
    );
  });

  describe('featureServerlessConversion$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_ServerlessConversion: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.featureServerlessConversion$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
