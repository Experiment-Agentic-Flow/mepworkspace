import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AutoRenameConfig } from '../config/auto-rename.config';
import { AutoRenameService } from './auto-rename.service';

describe('AutoRenameService', () => {
  const config: AutoRenameConfig = {
    drawingsURI: '',
    patternURI: '',
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AutoRenameService, { provide: AutoRenameConfig, useFactory: () => config }],
    })
  );

  it('should be created', () => {
    const service = TestBed.inject(AutoRenameService);
    expect(service).toBeTruthy();
  });

  describe('imageTextExtraction', () => {
    it('should call the specified URI with selected drawing image and drawing name, sheet number coordinates ', () => {
      const config = TestBed.inject(AutoRenameConfig);
      const uri = 'https://auto-rename-config';
      config.patternURI = uri;

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(AutoRenameService);
      const emits = [];
      subject
        .imageTextExtraction(
          [
            { id: 'id-1', name: 'name-1', imageUrl: 'image-url-1' },
            { id: 'id-2', name: 'name-2', imageUrl: 'image-url-2' },
          ],
          { patternHeight: 100, patternWidth: 200, patternX: 300, patternY: 400 },
          { patternHeight: 101, patternWidth: 201, patternX: 301, patternY: 401 }
        )
        .subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${config.patternURI}/ImageTextExtraction`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({
        imageUrls: ['image-url-1', 'image-url-2'],
        imageTextExtractionCoordinates: [
          {
            centerX: 300,
            centerY: 400,
            height: 100,
            width: 200,
          },
          {
            centerX: 301,
            centerY: 401,
            height: 101,
            width: 201,
          },
        ],
      });
      expect(emits[0]).toEqual({});
    });
  });

  describe('renameDrawings', () => {
    it('should call the specified URI with selected drawing image and drawing name, sheet number coordinates ', () => {
      const config = TestBed.inject(AutoRenameConfig);
      const uri = 'https://drawings-config';
      config.drawingsURI = uri;

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(AutoRenameService);
      const emits = [];
      subject
        .renameDrawings([
          {
            id: 'id-1',
            originalDrawingName: 'original-drawing-name-1',
            extractedDrawingName: 'extracted-drawing-name-1',
          },
          {
            id: 'id-2',
            originalDrawingName: 'original-drawing-name-2',
            extractedDrawingName: 'extracted-drawing-name-2',
          },
        ])
        .subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${config.drawingsURI}/drawing/rename`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({
        drawings: [
          {
            id: 'id-1',
            name: 'extracted-drawing-name-1',
          },
          {
            id: 'id-2',
            name: 'extracted-drawing-name-2',
          },
        ],
      });
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('verifyImageTextExtractionStatus', () => {
    it('should call the specified URI to verify image text extraction status with id', () => {
      const config = TestBed.inject(AutoRenameConfig);
      const uri = 'https://auto-rename-config';
      config.patternURI = uri;

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(AutoRenameService);
      const emits = [];
      subject.verifyImageTextExtractionStatus('id-1').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${config.patternURI}/ImageTextExtraction/id-1`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual({});
    });
  });
});
