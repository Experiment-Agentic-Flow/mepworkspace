import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONVERSION_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { PdfLoader } from '@hcworkspace/shared/utilities/pdf';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { TrimbleConversionService } from './trimble-conversion.service';

describe('TrimbleConversionService', () => {
  let httpTestingController: HttpTestingController;
  let pdfLoader: PdfLoader;
  let stateService: StateService;
  let trimbleConversionService: TrimbleConversionService;

  const conversionBaseUri = 'https://conversion.service/conversionservice';

  beforeEach(() => {
    pdfLoader = MockService(PdfLoader);
    spyOnAllFunctions(pdfLoader);

    stateService = {
      currentUserId$: of('current-user-id'),
    } as StateService;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: StateService, useValue: stateService },
        { provide: CONVERSION_BASE_URI, useValue: conversionBaseUri },
      ],
    });

    trimbleConversionService = TestBed.inject(TrimbleConversionService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('uploadFiles()', () => {
    it('should call given callback after uploading the given file', (done) => {
      spyOn(trimbleConversionService, 'getNewUploads').and.returnValue(
        of([
          {
            uploadUrl: 'upload-url',
            drawingId: 'drawing-id',
          },
        ])
      );
      let flushedUploadRequest = false;

      const file = { blob: {} as Blob, fileName: 'file-name.pdf', connectFileId: 'connect-file-id' };
      const callback = jasmine.createSpy('callback');

      trimbleConversionService.uploadFiles([file], callback).then(() => {
        expect(flushedUploadRequest).toBe(true);
        expect(callback).toHaveBeenCalledWith('file-name.pdf', 'drawing-id', 'connect-file-id');
        done();
      });

      // queue microtask so that upload request is checked only after getNewUploads is resolved
      queueMicrotask(() => {
        const req = httpTestingController.expectOne('upload-url');

        expect(req.request.method).toBe('PUT');
        expect(req.request.url).toEqual('upload-url');
        expect(req.request.body).toBe(file.blob);
        expect(req.request.headers.get('skipIntercept')).toEqual('true');
        req.flush('👌');

        flushedUploadRequest = true;
      });
    });
  });

  describe('getNewUploads()', () => {
    it('should get new uploads', (done) => {
      trimbleConversionService.getNewUploads(1).subscribe((result: any) => {
        expect(result).toBeTruthy();
        expect(result.uploadUrl).toBe('upload-url');
        done();
      });

      const req = httpTestingController.expectOne(`${conversionBaseUri}/convert/upload?count=1`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${conversionBaseUri}/convert/upload?count=1`);
      req.flush({ uploadUrl: 'upload-url' });
    });
  });

  describe('begin()', () => {
    it('should begin given conversion', (done) => {
      spyOnProperty(pdfLoader, 'isSupported').and.returnValue(true);
      trimbleConversionService.begin('drawing-id', 'estimate-id', 'file-name.pdf').subscribe((result: any) => {
        expect(result).toBe('👌');
        done();
      });

      const req = httpTestingController.expectOne(`${conversionBaseUri}/convert/begin`);

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual(`${conversionBaseUri}/convert/begin`);
      expect(req.request.body).toEqual({
        drawingId: 'drawing-id',
        jobId: 'estimate-id',
        incomingFormat: 'pdf',
        fileName: 'file-name',
        outputFormat: 'svg;png',
        dpi: 150,
        userId: 'current-user-id',
        supportsPageReviews: true,
      });
      req.flush('👌');
    });
  });

  describe('getPagesToReview()', () => {
    it('should get pages to review', (done) => {
      trimbleConversionService.getPagesToReview(1).subscribe((result: any) => {
        expect(result).toEqual([{ pageId: 'test-page-id' }]);
        done();
      });

      const req = httpTestingController.expectOne(`${conversionBaseUri}/page-reviews?done=false&count=1`);

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual(`${conversionBaseUri}/page-reviews?done=false&count=1`);
      req.flush([{ pageId: 'test-page-id' }]);
    });
  });

  describe('setPageReviewToDone()', () => {
    it('should get pages to review', (done) => {
      trimbleConversionService.setPageReviewToDone('test-page-id').subscribe((result: any) => {
        expect(result).toEqual(null);
        done();
      });

      const req = httpTestingController.expectOne(`${conversionBaseUri}/page-reviews/test-page-id`);

      expect(req.request.method).toBe('PATCH');
      expect(req.request.url).toEqual(`${conversionBaseUri}/page-reviews/test-page-id`);
      expect(req.request.body).toEqual({ done: true });
      req.flush(null);
    });
  });
});
