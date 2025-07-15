import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { PdfRenderer } from '@hcworkspace/shared/utilities/pdf';
import { MockService } from 'ng-mocks';
import { firstValueFrom, of, throwError } from 'rxjs';
import { TrimbleConversionPageReviewer } from './trimble-conversion.page-reviewer';
import { TrimbleConversionService } from './trimble-conversion.service';

describe('TrimbleConversionPageReviewer', () => {
  let authenticateApi: AuthenticateApi;
  let httpTestingController: HttpTestingController;
  let pdfRenderer: PdfRenderer;
  let trimbleConversionService: TrimbleConversionService;

  beforeEach(() => {
    authenticateApi = MockService(AuthenticateApi, {
      validAuthentication$: of(true),
    });

    pdfRenderer = MockService(PdfRenderer);
    spyOnAllFunctions(pdfRenderer);

    trimbleConversionService = MockService(TrimbleConversionService);
    spyOnAllFunctions(trimbleConversionService);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: PdfRenderer, useValue: pdfRenderer },
        { provide: TrimbleConversionService, useValue: trimbleConversionService },
      ],
    });

    trimbleConversionService = TestBed.inject(TrimbleConversionService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  describe('handlePagesToReview()', () => {
    it('happy with create thumbnail', async () => {
      // Testing 2 pages to review. After the first one is set to done, the second one is set, none after that.
      // reviewingPage$ must emit true when reviewing a page and false when done reviewing all pages.

      let pageToReview = {
        id: 'id1',
        pdfDownloadUrl: 'pdf-download-url1',
        pngUploadUrl: 'png-upload-url1',
        thumbnailUploadUrl: 'thumbnail-url1',
      };
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return of([pageToReview]);
      });
      (trimbleConversionService.setPageReviewToDone as jest.Mock).mockImplementation((donePageId) => {
        if (donePageId === 'id1') {
          pageToReview = {
            id: 'id2',
            pdfDownloadUrl: 'pdf-download-url2',
            pngUploadUrl: 'png-upload-url2',
            thumbnailUploadUrl: 'thumbnail-url2',
          };
        } else if (donePageId === 'id2') {
          pageToReview = null;
        }
        return of(null);
      });

      const blob1 = { type: 'blob1' } as Blob;
      const canvas1 = {
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(blob1);
          }) as any,
        width: 200,
        height: 20,
      } as HTMLCanvasElement;
      const blob2 = { type: 'blob2' } as Blob;
      const canvas2 = {
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(blob2);
          }) as any,
        width: 20,
        height: 200,
      } as HTMLCanvasElement;

      (pdfRenderer.renderPdfToCanvas as jest.Mock).mockImplementation((url) => {
        if (url === 'pdf-download-url1') {
          return Promise.resolve(canvas1);
        }
        if (url === 'pdf-download-url2') {
          return Promise.resolve(canvas2);
        }
        return Promise.reject(undefined);
      });

      const thumbnailCanvasBlob = { type: 'thumbnailCanvasBlob1' } as Blob;

      const resizedContext = {
        drawImage: jest.fn().mockName('drawImage'),
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
      } as unknown as CanvasRenderingContext2D;

      const resizedCanvas = {
        getContext: jest.fn().mockName('getContext').mockReturnValue(resizedContext) as any,
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(thumbnailCanvasBlob);
          }) as any,
        width: 1, // These will be set dynamically by the component
        height: 1,
      } as HTMLCanvasElement; // thumbnail

      jest.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        if (tagName === 'canvas') {
          return resizedCanvas;
        }
        return document.createElement(tagName);
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);

      subject.handlePagesToReview();

      expect(await firstValueFrom(subject.reviewingPage$)).toBe(true);

      await timeout();

      const req1 = httpTestingController.expectOne('png-upload-url1');
      expect(req1.request.method).toBe('PUT');
      expect(req1.request.body).toBe(blob1);
      req1.flush(null);

      await timeout();

      const thumbnailReq1 = httpTestingController.expectOne('thumbnail-url1');
      expect(thumbnailReq1.request.method).toBe('PUT');
      expect(thumbnailReq1.request.body).toBe(thumbnailCanvasBlob);
      thumbnailReq1.flush(null);

      await timeout();

      const req2 = httpTestingController.expectOne('png-upload-url2');
      expect(req2.request.method).toBe('PUT');
      expect(req2.request.body).toBe(blob2);
      req2.flush(null);

      await timeout();

      const thumbnailReq2 = httpTestingController.expectOne('thumbnail-url2');
      expect(thumbnailReq2.request.method).toBe('PUT');
      expect(thumbnailReq2.request.body).toBe(thumbnailCanvasBlob);
      thumbnailReq2.flush(null);

      // Wait for the final page processing to complete
      await timeout();

      // Verify we're done reviewing
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);
    });

    it('if get request fails, it should reset reviewingPage$ to false', (done) => {
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return throwError(() => '😭');
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);
      subject.handlePagesToReview().catch(async (err) => {
        expect(err).toBe('😭');
        expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);
        done();
      });
    });

    it('should do nothing if already reviewing', async () => {
      let pageToReview = {
        id: 'id1',
        pdfDownloadUrl: 'pdf-download-url1',
        pngUploadUrl: 'png-upload-url1',
      };
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return of([pageToReview]);
      });
      (trimbleConversionService.setPageReviewToDone as jest.Mock).mockImplementation((donePageId) => {
        if (donePageId === 'id1') {
          pageToReview = null;
        }
        return of(null);
      });

      const blob1 = { type: 'blob1' } as Blob;
      const canvas1 = {
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(blob1);
          }) as any,
      } as HTMLCanvasElement;
      (pdfRenderer.renderPdfToCanvas as jest.Mock).mockImplementation(() => {
        if (pageToReview.pdfDownloadUrl === 'pdf-download-url1') {
          return Promise.resolve(canvas1);
        }
        return Promise.reject(undefined);
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);

      subject.handlePagesToReview();
      subject.handlePagesToReview(); // should do nothing

      await timeout();

      {
        const req = httpTestingController.expectOne(`png-upload-url1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toBe(blob1);
        req.flush(null);
      }

      await timeout();

      expect(trimbleConversionService.setPageReviewToDone).toHaveBeenCalledTimes(1);
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);
    });

    it('if upload fails, it should still set review to done', async () => {
      let pageToReview = {
        id: 'id1',
        pdfDownloadUrl: 'pdf-download-url1',
        pngUploadUrl: 'png-upload-url1',
      };
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return of([pageToReview]);
      });
      (trimbleConversionService.setPageReviewToDone as jest.Mock).mockImplementation((donePageId) => {
        if (donePageId === 'id1') {
          pageToReview = null;
        }
        return of(null);
      });

      const blob1 = { type: 'blob1' } as Blob;
      const canvas1 = {
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(blob1);
          }) as any,
      } as HTMLCanvasElement;
      (pdfRenderer.renderPdfToCanvas as jest.Mock).mockImplementation(() => {
        if (pageToReview.pdfDownloadUrl === 'pdf-download-url1') {
          return Promise.resolve(canvas1);
        }
        return Promise.reject(undefined);
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);

      subject.handlePagesToReview();

      await timeout();

      {
        const req = httpTestingController.expectOne(`png-upload-url1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toBe(blob1);
        req.error(new ProgressEvent('😭'));
      }

      await timeout();

      expect(trimbleConversionService.setPageReviewToDone).toHaveBeenCalledExactlyOnceWith('id1');
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith(
        'Failed to upload reviewed page PNG id1',
        expect.anything()
      );
    });

    it('if pdf render fails, it should still set review to done', async () => {
      let pageToReview = {
        id: 'id1',
        pdfDownloadUrl: 'pdf-download-url1',
        pngUploadUrl: 'png-upload-url1',
      };
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return of([pageToReview]);
      });
      (trimbleConversionService.setPageReviewToDone as jest.Mock).mockImplementation((donePageId) => {
        if (donePageId === 'id1') {
          pageToReview = null;
        }
        return of(null);
      });

      (pdfRenderer.renderPdfToCanvas as jest.Mock).mockImplementation(() => {
        return Promise.reject('😭');
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);

      subject.handlePagesToReview();

      await timeout();

      expect(trimbleConversionService.setPageReviewToDone).toHaveBeenCalledExactlyOnceWith('id1');
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith(
        'Failed to render reviewed page PNG',
        expect.anything()
      );
    });

    it('if creating blob from canvas fails, it should still set review to done', async () => {
      let pageToReview = {
        id: 'id1',
        pdfDownloadUrl: 'pdf-download-url1',
        pngUploadUrl: 'png-upload-url1',
      };
      (trimbleConversionService.getPagesToReview as jest.Mock).mockImplementation(() => {
        return of([pageToReview]);
      });
      (trimbleConversionService.setPageReviewToDone as jest.Mock).mockImplementation((donePageId) => {
        if (donePageId === 'id1') {
          pageToReview = null;
        }
        return of(null);
      });

      const canvas1 = {
        toBlob: jest
          .fn()
          .mockName('toBlob')
          .mockImplementation((callback) => {
            callback(); // no blob 😭
          }) as any,
      } as HTMLCanvasElement;
      (pdfRenderer.renderPdfToCanvas as jest.Mock).mockImplementation(() => {
        if (pageToReview.pdfDownloadUrl === 'pdf-download-url1') {
          return Promise.resolve(canvas1);
        }
        return Promise.reject(undefined);
      });

      const subject = TestBed.inject(TrimbleConversionPageReviewer);

      subject.handlePagesToReview();

      await timeout();

      expect(trimbleConversionService.setPageReviewToDone).toHaveBeenCalledExactlyOnceWith('id1');
      expect(await firstValueFrom(subject.reviewingPage$)).toBe(false);

      expect(TestBed.inject(Logger).error).toHaveBeenCalledWith(
        'Failed to render reviewed page PNG',
        expect.anything()
      );
    });
  });

  /**
   * Helper function to await a task, so that promises (microtasks) generated by `firstValueFrom` can resolve.
   * @note could use `tick` instead but that will not work in jest
   */
  function timeout() {
    return new Promise((resolve) => {
      setTimeout(resolve);
    });
  }
});
