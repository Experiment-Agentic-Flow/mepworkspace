import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { TakeoffView, TakeoffDataModel } from '@hcworkspace/data-models/estimate-models';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles/es6';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { DrawingsDataAccessConfig } from '@hcworkspace/shared/drawings/data-access';

describe('SharedDrawingsStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of()
  }

  const mepAuthenticateFacadeStub = <any>{
    userId$: of(),
    token$: of()
  };

  const estimatesFacadeStub = <any>{
    selectedEstimateId$: of(),
    isMetric$: of()
  }

  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: TakeoffService, useValue: {} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useValue: {} },
        { provide: GraphicalTakeoffFacade, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
      ]
    });
  });

  describe('canDeleteDrawing', () => {
    class TakeoffViewStub implements TakeoffView {
      auditList: TakeoffDataModel[];
      takeoffRecords: string[];
      canvasRecords: string[];
      totalPrice: number;
      totalLabor: number;
      message: string;
    }

    it('should emit false if there are drawings', () => {
      const tv = new TakeoffViewStub();
      tv.auditList = [{ groupId: 'g', itemId: 'i', auditType: '', primaryPayload: '', secondaryPayload: '' }];

      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = () => of(tv);

      const subject = TestBed.inject(SharedDrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({
        next(v) {
          emissions.push(v);
        }
      });

      expect(emissions).toEqual([false]);
    });

    it('should emit true if there are NOT drawings', () => {
      const tv = new TakeoffViewStub();
      tv.auditList = [];
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = () => of(tv);

      const subject = TestBed.inject(SharedDrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({
        next(v) {
          emissions.push(v);
        }
      });

      expect(emissions).toEqual([true]);
    });

    it('should pass the drawing id to the takeoffService', () => {
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = jasmine
        .createSpy('getAllTakeoffRecordsByDrawingId')
        .and.returnValue(of());

      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(takeoffService.getAllTakeoffRecordsByDrawingId).toHaveBeenCalledWith('drawing-id');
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
  })

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableNewDrawingList$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingList: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.enableNewDrawingList$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('Should call annotationsFacade.updateAnnotationsScale ', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.updateAnnotationsScale = () => { };

    const updateAnnotationsScaleSpy = spyOn(annotationsFacadeStub, 'updateAnnotationsScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333
    subject.updateAnnotationsScale('ScaleId', scaleMultiplierRatio);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const graphicalTakeoffFacadeStub = TestBed.inject(GraphicalTakeoffFacade) as GraphicalTakeoffFacade;
    graphicalTakeoffFacadeStub.updateScale = () => { };

    const updateEstimateItmesSpy = spyOn(graphicalTakeoffFacadeStub, 'updateScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333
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
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('Estimate Id 1');

    const subject = TestBed.inject(SharedDrawingsStateService);
    subject.selectedEstimateId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Estimate Id 1');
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

  describe('trimbleConversionService$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_TrimbleConversionService: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.useTrimbleConversionService$).toBeObservable(hot('a', { a: value }));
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
});
