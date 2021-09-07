import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { TakeoffView, TakeoffDataModel } from '@hcworkspace/data-models/estimate-models';
import { TakeoffService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from 'jasmine-marbles/es6';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('SharedDrawingsStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of()
  }

  const mepAuthenticateFacadeStub = <any>{
    userId$: of()
  };

  const annotationsFacadeStub = <any>{
    drawingIdsHasAnnotations$: of(),
    loadDrawingIdsHasAnnotationsByEstimateId(estimateId: string) {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: TakeoffService, useValue: {} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub }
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

  describe('load drawing Ids which has annotations', () => {
    it('drawingIdsHasAnnotations$ should return drawing Ids', () => {
      let result: string[] = [];
      const mockDrawingIds = ['1', '2'];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.drawingIdsHasAnnotations$ = of(mockDrawingIds);

      subject.drawingIdsHasAnnotations$.subscribe((res) => result = res);

      expect(result).toEqual(mockDrawingIds);
    });

    it('should call loadDrawingIdsHasAnnotationsByEstimateId on the annotationsFacade when loadDrawingIdsHasAnnotationsByEstimateId is called', () => {
      const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
      annotationsFacadeStub.loadDrawingIdsHasAnnotationsByEstimateId = () => {};

      const facadeSpy = spyOn(annotationsFacadeStub, 'loadDrawingIdsHasAnnotationsByEstimateId');
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.loadDrawingIdsHasAnnotationsByEstimateId('estimateId');

      expect(facadeSpy).toHaveBeenCalled();
    });
  });

});
