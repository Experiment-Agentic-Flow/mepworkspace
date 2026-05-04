import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Store } from '@ngrx/store';
import { VersionDrawingsService } from './version-drawings.service';

describe('VersionDrawingsService', () => {
  const drawingsBaseUri = 'http://drawings.service/drawingsservice';

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        VersionDrawingsService,
        { provide: DRAWINGS_BASE_URI, useValue: drawingsBaseUri },
        { provide: Store, useFactory: () => store },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(VersionDrawingsService);
    expect(subject).toBeTruthy();
  });

  describe('orchestrateCopyAnnotationsToNewDrawing', () => {
    it('should send a post request to orchestrate the copy annotations and swap drawings process', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const versionDrawingRequests = [{
        correlationId: 'correlation-id',
        originalDrawingId: 'drawing1',
        revisedDrawingId: 'drawing2',
        transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        estimateId: 'estimate-id'
      }]
      subject
        .orchestrateCopyAnnotationsToNewDrawing(
          versionDrawingRequests
        )
        .subscribe((drawings) => {});

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/v2/drawing/versions`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual([{
        originalDrawingId: 'drawing1',
        revisedDrawingId: 'drawing2',
        transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        estimateId: 'estimate-id',
        correlationId: 'correlation-id',
      }]);

      req.flush([]);
    });
  });

  describe('orchestrateCopyAnnotationsCancelRequested', () => {
    it('should send a post request to orchestrate the cancel version drawings process', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: VersionDrawingsService = TestBed.inject(VersionDrawingsService);
      const correlationIds = ['correlationId1', 'correlationId2'];
      const estimateId = 'estimateId';

      subject
        .orchestrateCopyAnnotationsCancelRequested(
          correlationIds,
          estimateId
        )
        .subscribe((cancel) => {});

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/v2/drawing/cancelVersions`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({
        correlationIds,
        estimateId
      });

      req.flush([]);
    });
  });

  describe('restoreDrawingVersion', () => {
    it('should send a post request to restore a drawing version', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: VersionDrawingsService = TestBed.inject(VersionDrawingsService);

      const restoreDrawingVersionRequest = {
        correlationId: 'correlation-id',
        drawingToRestoreId: 'drawing-to-restore',
        currentDrawingId: 'current-drawing',
        estimateId: 'estimate-id',
      };

      subject.restoreDrawingVersion(restoreDrawingVersionRequest).subscribe();

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/v2/drawing/versions/restore`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(restoreDrawingVersionRequest);

      req.flush({});
    });
  });

});
