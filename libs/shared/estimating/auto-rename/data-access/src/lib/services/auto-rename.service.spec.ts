import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';

import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { AutoRenameService } from './auto-rename.service';

describe('AutoRenameService', () => {
  const patternBaseUri = 'http://pattern.service/patternservice';
  const drawingsBaseUri = 'http://drawings.service/drawingsservice';

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AutoRenameService,
        { provide: DRAWINGS_BASE_URI, useValue: drawingsBaseUri },
        { provide: PATTERN_BASE_URI, useValue: patternBaseUri },
      ],
    })
  );

  it('should be created', () => {
    const service = TestBed.inject(AutoRenameService);
    expect(service).toBeTruthy();
  });

  describe('imageTextExtraction', () => {
    it('should call the specified URI with selected drawing image and drawing name, sheet number coordinates ', () => {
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
      const testRequest = httpTestingController.expectOne(`${patternBaseUri}/ImageTextExtraction`);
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
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(AutoRenameService);
      const emits = [];
      subject
        .renameDrawings([
          {
            id: 'id-1',
            originalDrawingName: 'original-drawing-name-1',
            extractedDrawingName: 'extracted-drawing-name-1',
            extractedNumberText: 'sheet-number-1',
          },
          {
            id: 'id-2',
            originalDrawingName: 'original-drawing-name-2',
            extractedDrawingName: 'extracted-drawing-name-2',
            extractedNumberText: 'sheet-number-2',
          },
        ])
        .subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/rename`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({
        drawings: [
          {
            id: 'id-1',
            name: 'extracted-drawing-name-1',
            numberText: 'sheet-number-1',
          },
          {
            id: 'id-2',
            name: 'extracted-drawing-name-2',
            numberText: 'sheet-number-2',
          },
        ],
      });
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('verifyImageTextExtractionStatus', () => {
    it('should call the specified URI to verify image text extraction status with id', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(AutoRenameService);
      const emits = [];
      subject.verifyImageTextExtractionStatus('id-1').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${patternBaseUri}/ImageTextExtraction/id-1`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual({});
    });
  });
});
