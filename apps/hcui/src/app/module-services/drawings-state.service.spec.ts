import { TestBed } from '@angular/core/testing';
import { DrawingsStateService } from './drawings-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { EMPTY, of } from 'rxjs';
import { TakeoffView, TakeoffDataModel } from '@hcworkspace/data-models/estimate-models';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { hot } from '@nrwl/angular/testing';

describe('DrawingStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    clearToken() {},
    clearSession() {},
  };

  const estimatesFacadeStub = <any>{
    editEstimate() {},
    loadEstimate() {},
    selectPhysicalDrawing() {},
  };

  const licenseFacadeStub = <any>{
    get featureNewApplicationNavigation$() {
      return EMPTY;
    },
    featureFlagData$: of()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DrawingsStateService,
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: TakeoffService, useValue: {} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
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

      const subject = TestBed.inject(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({
        next(v) {
          emissions.push(v);
        },
      });

      expect(emissions).toEqual([false]);
    });

    it('should emit true if there are NOT drawings', () => {
      const tv = new TakeoffViewStub();
      tv.auditList = [];
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = () => of(tv);

      const subject = TestBed.inject(DrawingsStateService);

      const emissions = [];
      subject.canDeleteDrawing('drawing-id').subscribe({
        next(v) {
          emissions.push(v);
        },
      });

      expect(emissions).toEqual([true]);
    });

    it('should pass the drawing id to the takeoffService', () => {
      const takeoffService: TakeoffService = TestBed.inject(TakeoffService);
      takeoffService.getAllTakeoffRecordsByDrawingId = jasmine
        .createSpy('getAllTakeoffRecordsByDrawingId')
        .and.returnValue(of());

      const subject = TestBed.inject(DrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(takeoffService.getAllTakeoffRecordsByDrawingId).toHaveBeenCalledWith('drawing-id');
    });
  });

  it('should clearToken', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const clearTokenSpy = spyOn(mepAuthenticateFacade, 'clearToken');

    const subject = TestBed.inject(DrawingsStateService);

    subject.clearToken();

    expect(clearTokenSpy).toHaveBeenCalledTimes(1);
  });

  it('should clearSession', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const clearSessionSpy = spyOn(mepAuthenticateFacade, 'clearSession');

    const subject = TestBed.inject(DrawingsStateService);

    subject.clearSession();

    expect(clearSessionSpy).toHaveBeenCalledTimes(1);
  });

  it('should saveEstimate', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const editEstimateSpy = spyOn(estimatesFacade, 'editEstimate');

    const subject = TestBed.inject(DrawingsStateService);

    const estimate = <any>{};
    const featureScheduleItems = true;
    const isNewEstimatesFeatureEnabled = false;

    subject.saveEstimate(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled);

    expect(editEstimateSpy).toHaveBeenCalledWith(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled);
  });

  it('should loadEstimate', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const loadEstimateSpy = spyOn(estimatesFacade, 'loadEstimate');

    const subject = TestBed.inject(DrawingsStateService);

    const id = 'id';

    subject.loadEstimate(id);

    expect(loadEstimateSpy).toHaveBeenCalledWith(id);
  });

  it('should selectPhysicalDrawing', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    const selectPhysicalDrawingSpy = spyOn(estimatesFacade, 'selectPhysicalDrawing');

    const subject = TestBed.inject(DrawingsStateService);

    const drawingId = 'drawingId';

    subject.selectPhysicalDrawing(drawingId);

    expect(selectPhysicalDrawingSpy).toHaveBeenCalledWith(drawingId);
  });
  describe('multiSelection and reOrdering', () => {
    it('enableMultiSelection$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(DrawingsStateService);
      subject.enableMultiSelection$ = of(true);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableMultiSelection$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(DrawingsStateService);
      subject.enableMultiSelection$ = of(false);

      subject.enableMultiSelection$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });

    it('enableReordering$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(DrawingsStateService);
      subject.enableReordering$ = of(true);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    it('enableReordering$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(DrawingsStateService);
      subject.enableReordering$ = of(false);

      subject.enableReordering$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(false);
    });
  });

  it('should return featureNewApplicationNavigation$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    let result;
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    const subject = TestBed.inject(DrawingsStateService);

    subject.featureNewApplicationNavigation$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  describe('enableNewDrawingList$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingList: value } });
        const subject = TestBed.inject(DrawingsStateService);
        expect(subject.enableNewDrawingList$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
