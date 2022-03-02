import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AnnotationsConfig } from '../config/annotations.config';
import { DrawingCompareService } from './drawing-compare.service';

describe('DrawingCompareService', () => {
  const config: AnnotationsConfig = <any>{};
 
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingCompareService,
        { provide: AnnotationsConfig, useFactory: () => config }        
      ],
    })
  );

  it('should be created', () => {
    const service: DrawingCompareService = TestBed.inject(DrawingCompareService);
    expect(service).toBeTruthy();
  });

  describe('manuallyAlignDrawings', () => {
    it('should save an annotationGroup', () => {
      const config: AnnotationsConfig = TestBed.inject(AnnotationsConfig);
      const uri = 'http://annotations.service/drawingcompare';
      config.drawingCompareURI = uri;

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingCompareService = TestBed.inject(DrawingCompareService);

      subject.manuallyAlignDrawings([{key:"a", value: 123456}, {key:"b", value: 789}]).subscribe();

      const request = httpTestingController.expectOne(uri + '/manual?a=123456&b=789');
      expect(request.request.method).toEqual('GET');
    });
  });

});
