import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DrawingCompareService } from './drawing-compare.service';
import { DRAWING_COMPARE_BASE_URI } from '@hcworkspace/shared/estimating/drawing-compare/tokens';

describe('DrawingCompareService', () => {
  const mockDrawingCompareBaseUri = 'http://new.service/drawingcompare';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingCompareService,
        { provide: DRAWING_COMPARE_BASE_URI, useValue: mockDrawingCompareBaseUri },
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingCompareService = TestBed.inject(DrawingCompareService);
    expect(service).toBeTruthy();
  });

  describe('manuallyAlignDrawings', () => {
    it('should call the new service URI with x/y coordinate parameters', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

      subject
        .manuallyAlignDrawings([
          { key: 'a', value: 100 },
          { key: 'b', value: 200 },
          { key: 'c', value: 300 },
          { key: 'd', value: 400 },
        ])
        .subscribe();

      const request = httpTestingController.expectOne(
        mockDrawingCompareBaseUri + '/manual'
      );
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({
        x1: 100,
        y1: 200,
        x2: 300,
        y2: 400
      });
    });

    it('should map points array indices to x/y coordinate names correctly', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

      subject
        .manuallyAlignDrawings([
          { key: 'point1x', value: 10 },
          { key: 'point1y', value: 20 },
          { key: 'point2x', value: 30 },
          { key: 'point2y', value: 40 },
          { key: 'point3x', value: 50 },
          { key: 'point3y', value: 60 },
          { key: 'point4x', value: 70 },
          { key: 'point4y', value: 80 },
        ])
        .subscribe();

      const request = httpTestingController.expectOne(
        mockDrawingCompareBaseUri + '/manual'
      );
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({
        x1: 10,
        y1: 20,
        x2: 30,
        y2: 40,
        x3: 50,
        y3: 60,
        x4: 70,
        y4: 80
      });
    });
  });

  describe('automaticallyAlignDrawings', () => {
    it('should call the new service URI with POST request and request body', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

      subject.automaticallyAlignDrawings('url1', 'url2', 5, 10, null, -90).subscribe();

      const request = httpTestingController.expectOne(mockDrawingCompareBaseUri + '/auto');
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({
        image1: 'url1',
        image2: 'url2',
        features: 5,
        percent: 10,
        matrix: null,
        rotation: -90
      });
    });

    it('should include matrix in the request body when provided', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

      subject.automaticallyAlignDrawings('imageA', 'imageB', 3, 15, 'matrixValue', 180).subscribe();

      const request = httpTestingController.expectOne(mockDrawingCompareBaseUri + '/auto');
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({
        image1: 'imageA',
        image2: 'imageB',
        features: 3,
        percent: 15,
        matrix: 'matrixValue',
        rotation: 180
      });
    });
  });
});
