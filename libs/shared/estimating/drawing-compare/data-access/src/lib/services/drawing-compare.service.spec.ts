import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DrawingCompareServiceConfig } from '../config/drawing-compare-service.config';
import { DrawingCompareService } from './drawing-compare.service';
import { DRAWING_COMPARE_BASE_URI } from '@hcworkspace/shared/estimating/drawing-compare/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';

describe('DrawingCompareService', () => {
  const config: DrawingCompareServiceConfig = <any>{
    drawingCompareSettings: {
      drawingCompareManualURI: '',
      drawingCompareAutoURI: '',
    },
  };
  const mockDrawingCompareBaseUri = 'http://new.service/drawingcompare';
  let featureFlagSignal = signal(false);
  let mockFeatureFlagsApi: jest.Mocked<FeatureFlagsApi>;

  beforeEach(() => {
    featureFlagSignal = signal(false);
    mockFeatureFlagsApi = {
      getFlagStatus: jest.fn().mockReturnValue(featureFlagSignal)
    } as any;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingCompareService,
        { provide: DrawingCompareServiceConfig, useFactory: () => config },
        { provide: DRAWING_COMPARE_BASE_URI, useValue: mockDrawingCompareBaseUri },
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi }
      ],
    });
  });

  it('should be created', () => {
    const service: DrawingCompareService = TestBed.inject(DrawingCompareService);
    expect(service).toBeTruthy();
  });

  describe('manuallyAlignDrawings', () => {
    describe('when featureDrawingCompareServiceChange is disabled', () => {
      beforeEach(() => {
        featureFlagSignal.set(false);
      });

      it('should call the serverless URI with the manually chosen points', () => {
        const config: DrawingCompareServiceConfig = TestBed.inject(DrawingCompareServiceConfig);
        const uri = 'http://annotations.service/drawingcompare';
        config.drawingCompareSettings.drawingCompareManualURI = uri;

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

        subject
          .manuallyAlignDrawings([
            { key: 'a', value: 123456 },
            { key: 'b', value: 789 },
          ])
          .subscribe();

        const request = httpTestingController.expectOne(uri + '?a=123456&b=789');
        expect(request.request.method).toEqual('GET');
      });
    });

    describe('when featureDrawingCompareServiceChange is enabled', () => {
      beforeEach(() => {
        featureFlagSignal.set(true);
      });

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
  });

  describe('automaticallyAlignDrawings', () => {
    describe('when featureDrawingCompareServiceChange is disabled', () => {
      beforeEach(() => {
        featureFlagSignal.set(false);
      });

      it('should call the serverless URI', () => {
        const config: DrawingCompareServiceConfig = TestBed.inject(DrawingCompareServiceConfig);
        const uri = 'http://annotations.service/drawingcompare';
        config.drawingCompareSettings.drawingCompareAutoURI = uri;

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

        subject.automaticallyAlignDrawings('url1', 'url2', 1, 2, null, -270).subscribe();

        const request = httpTestingController.expectOne(
          uri + '?image1=url1&image2=url2&features=1&percent=2&rotation=-270'
        );
        expect(request.request.method).toEqual('GET');
      });

      it('should call the serverless URI with a matrix', () => {
        const config: DrawingCompareServiceConfig = TestBed.inject(DrawingCompareServiceConfig);
        const uri = 'http://annotations.service/drawingcompare';
        config.drawingCompareSettings.drawingCompareAutoURI = uri;

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

        subject.automaticallyAlignDrawings('url1', 'url2', 1, 2, 'a', 270).subscribe();

        const request = httpTestingController.expectOne(
          uri + '?image1=url1&image2=url2&features=1&percent=2&rotation=270&matrix=a'
        );
        expect(request.request.method).toEqual('GET');
      });

      it('should call the serverless URI with a rotation', () => {
        const config: DrawingCompareServiceConfig = TestBed.inject(DrawingCompareServiceConfig);
        const uri = 'http://annotations.service/drawingcompare';
        config.drawingCompareSettings.drawingCompareAutoURI = uri;

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

        subject.automaticallyAlignDrawings('url1', 'url2', 1, 2, null, -270).subscribe();

        const request = httpTestingController.expectOne(
          uri + '?image1=url1&image2=url2&features=1&percent=2&rotation=-270'
        );
        expect(request.request.method).toEqual('GET');
      });
    });

    describe('when featureDrawingCompareServiceChange is enabled', () => {
      beforeEach(() => {
        featureFlagSignal.set(true);
      });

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
});
