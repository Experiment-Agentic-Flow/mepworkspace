import { TestBed } from '@angular/core/testing';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { DrawingsFacade } from '../+state/drawings.facade';
import { VersionDrawingsFacade } from '../+state/version-drawings/version-drawings.facade';
import { VersionDrawingsApiService } from './version-drawings-api.service';

describe('VersionDrawingsApiService', () => {
  let actions$: ReplaySubject<any>;
  let drawingsFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingsFacade);

    estimatesApi = MockService(EstimatesApi, {});

    const versionDrawingFacade = MockService(VersionDrawingsFacade);
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        VersionDrawingsApiService,
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: VersionDrawingsFacade, useValue: versionDrawingFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCompleted', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawingsCompleted function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingFacade, 'orchestrateCopyAnnotationsToNewDrawingsCompleted').mockImplementation();

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotationsToNewDrawingsCompleted();

      expect(versionDrawingFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
    });
  });

  describe('orchestrateCopyAnnotations()', () => {
    it('should call orchestrateCopyAnnotations on the drawings facade', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingFacade, 'orchestrateCopyAnnotations').mockImplementation();

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotations(<any>[{ originalDrawingId: 'drawing1', estimateId: 'estimateId' }]);

      expect(versionDrawingFacade.orchestrateCopyAnnotations).toHaveBeenCalledWith(<any>[
        { originalDrawingId: 'drawing1', estimateId: 'estimateId' },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCanceled()', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawingsCancelled on the drawings facade', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      jest.spyOn(versionDrawingFacade, 'orchestrateCopyAnnotationsToNewDrawingsCancelled').mockImplementation();

      const correlationIds = ['correlationId1', 'correlationId2'];
      const estimateId = 'estimateId';

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds, estimateId);

      expect(versionDrawingFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).toHaveBeenCalledWith(
        correlationIds,
        estimateId
      );
    });
  });
});
