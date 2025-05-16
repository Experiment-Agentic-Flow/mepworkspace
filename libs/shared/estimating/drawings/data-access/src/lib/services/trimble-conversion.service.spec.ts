import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CONVERSION_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { PdfLoader } from '@hcworkspace/shared/utilities/pdf';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TrimbleConversionService } from './trimble-conversion.service';

describe('TrimbleConversionService', () => {
  let httpTestingController: HttpTestingController;
  let pdfLoader: PdfLoader;
  let authenticateApi: AuthenticateApi;
  let trimbleConversionService: TrimbleConversionService;

  const conversionBaseUri = 'https://conversion.service/conversionservice';

  beforeEach(() => {
    pdfLoader = MockService(PdfLoader);
    spyOnAllFunctions(pdfLoader);

    authenticateApi = MockService(AuthenticateApi, {
      userId$: of('current-user-id'),
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PdfLoader, useValue: pdfLoader },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: CONVERSION_BASE_URI, useValue: conversionBaseUri },
      ],
    });

    trimbleConversionService = TestBed.inject(TrimbleConversionService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('uploadFiles()', () => {
    it('should call given callback after uploading the given file', async () => {
      jest.useFakeTimers();
      jest.spyOn(trimbleConversionService, 'getNewUploads').mockReturnValue(
        of([
          {
            uploadUrl: 'upload-url',
            drawingId: 'drawing-id',
          },
        ])
      );

      const file = { blob: {} as Blob, fileName: 'file-name.pdf', connectFileId: 'connect-file-id' };
      const callback = jest.fn().mockName('callback');

      trimbleConversionService.uploadFiles([file], callback);
      await jest.runAllTimersAsync();

      const req = httpTestingController.expectOne('upload-url');
      expect(req.request.method).toBe('PUT');
      expect(req.request.url).toEqual('upload-url');
      expect(req.request.body).toBe(file.blob);
      expect(req.request.headers.get('skipIntercept')).toEqual('true');
      req.flush('👌');

      await jest.runAllTimersAsync();

      expect(callback).toHaveBeenCalledWith('file-name.pdf', 'drawing-id', 'connect-file-id');

      jest.useRealTimers();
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
      jest.spyOn(pdfLoader, 'isSupported', 'get').mockReturnValue(true);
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
