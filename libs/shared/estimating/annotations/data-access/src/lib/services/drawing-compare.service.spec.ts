import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnnotationsConfig } from '../config/annotations.config';
import { DrawingCompareService } from './drawing-compare.service';

describe('DrawingCompareService', () => {
  const config: AnnotationsConfig = <any>{
    drawingCompareSettings: {
      drawingCompareManualURI: '',
      drawingCompareAutoURI: '',
    },
    measurementReportURI: '',
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DrawingCompareService, { provide: AnnotationsConfig, useFactory: () => config }],
    })
  );

  it('should be created', () => {
    const service: DrawingCompareService = TestBed.inject(DrawingCompareService);
    expect(service).toBeTruthy();
  });

  describe('manuallyAlignDrawings', () => {
    it('should call the specified URI with the manually chosen points', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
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

  describe('automaticallyAlignDrawings', () => {
    it('should call the specified URI', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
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

    it('should call the specified URI with a matrix', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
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

    it('should call the specified URI with a rotation', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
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
});
