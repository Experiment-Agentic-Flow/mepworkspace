import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('SharedDrawingsStateService', () => {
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
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub }
      ]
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
  })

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
