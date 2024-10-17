import { TestBed } from '@angular/core/testing';
import { ReplaySubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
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

  describe('createVersionDrawingHubConnection', () => {
    it('should call versionDrawingFacade function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'createVersionDrawingHubConnection');

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.createVersionDrawingHubConnection('estimate-id');

      expect(versionDrawingFacade.createVersionDrawingHubConnection).toHaveBeenCalledWith('estimate-id');
    });
  });

  describe('disconnectVersionDrawingHub', () => {
    it('should call versionDrawingFacade function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'disconnectVersionDrawingHub');

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.disconnectVersionDrawingHub('estimate-id');

      expect(versionDrawingFacade.disconnectVersionDrawingHub).toHaveBeenCalledWith('estimate-id');
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCompleted', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawingsCompleted function', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'orchestrateCopyAnnotationsToNewDrawingsCompleted');

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotationsToNewDrawingsCompleted();

      expect(versionDrawingFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted).toHaveBeenCalled();
    });
  });

  describe('orchestrateCopyAnnotations()', () => {
    it('should call orchestrateCopyAnnotations on the drawings facade', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'orchestrateCopyAnnotations');

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotations(<any>[
        { originalDrawingId: 'drawing1', estimateId: 'estimateId' },
      ]);

      expect(versionDrawingFacade.orchestrateCopyAnnotations).toHaveBeenCalledWith(<any>[
        { originalDrawingId: 'drawing1', estimateId: 'estimateId' },
      ]);
    });
  });

  describe('orchestrateCopyAnnotationsToNewDrawingsCanceled()', () => {
    it('should call orchestrateCopyAnnotationsToNewDrawingsCancelled on the drawings facade', () => {
      const versionDrawingFacade = TestBed.inject(VersionDrawingsFacade);
      spyOn(versionDrawingFacade, 'orchestrateCopyAnnotationsToNewDrawingsCancelled');

      const correlationIds = ['correlationId1', 'correlationId2'];
      const estimateId = 'estimateId';

      const subject = TestBed.inject(VersionDrawingsApiService);
      subject.orchestrateCopyAnnotationsToNewDrawingsCanceled(correlationIds, estimateId);

      expect(versionDrawingFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled).toHaveBeenCalledWith(correlationIds, estimateId);
    });
  });

});
