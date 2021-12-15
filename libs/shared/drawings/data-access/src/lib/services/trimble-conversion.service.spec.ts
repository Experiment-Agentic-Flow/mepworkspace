import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { TrimbleConversionService } from './trimble-conversion.service';

describe('TrimbleConversionService', () => {
  let drawingsConfig: DrawingsDataAccessConfig;
  let httpTestingController: HttpTestingController;
  let stateService: StateService;
  let trimbleConversionService: TrimbleConversionService;

  beforeEach(() => {
    drawingsConfig = {
      drawingsTrimbleConversionURI: 'trimble-conversion-uri',
    } as DrawingsDataAccessConfig;

    stateService = {
      currentUserId$: of('current-user-id'),
    } as StateService;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TrimbleConversionService,
        { provide: DrawingsDataAccessConfig, useValue: drawingsConfig },
        { provide: StateService, useValue: stateService },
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

      const file = { name: 'file-name.pdf' } as File;
      const callback = jasmine.createSpy('callback');

      trimbleConversionService.uploadFiles([file], callback).then(() => {
        expect(flushedUploadRequest).toBe(true);
        expect(callback).toHaveBeenCalledWith('file-name.pdf', 'drawing-id');
        done();
      });

      // queue microtask so that upload request is checked only after getNewUploads is resolved
      queueMicrotask(() => {
        const req = httpTestingController.expectOne('upload-url');

        expect(req.request.method).toBe('PUT');
        expect(req.request.url).toEqual('upload-url');
        expect(req.request.body).toBe(file);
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

      const req = httpTestingController.expectOne('trimble-conversion-uri/convert/upload?count=1');

      expect(req.request.method).toBe('GET');
      expect(req.request.url).toEqual('trimble-conversion-uri/convert/upload?count=1');
      req.flush({ uploadUrl: 'upload-url' });
    });
  });

  describe('begin()', () => {
    it('should begin given conversion', (done) => {
      trimbleConversionService.begin('drawing-id', 'estimate-id', 'file-name.pdf').subscribe((result: any) => {
        expect(result).toBe('👌');
        done();
      });

      const req = httpTestingController.expectOne('trimble-conversion-uri/convert/begin');

      expect(req.request.method).toBe('POST');
      expect(req.request.url).toEqual('trimble-conversion-uri/convert/begin');
      expect(req.request.body).toEqual({
        drawingId: 'drawing-id',
        jobId: 'estimate-id',
        incomingFormat: 'pdf',
        fileName: 'file-name',
        outputFormat: 'png',
        dpi: 150,
        pageToConvert: null,
        colorize: true,
        userId: 'current-user-id',
        outputQueue: 1,
      });
      req.flush('👌');
    });
  });
});
