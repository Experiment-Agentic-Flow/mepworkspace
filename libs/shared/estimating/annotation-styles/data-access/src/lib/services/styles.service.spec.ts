import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { StylesService } from './styles.service';

describe('StylesService', () => {
  let httpTestingController: HttpTestingController;
  let service: StylesService;

  const STYLE_MOCK = <Style>{
    name: 'style-name',
    pointStyle: 'text',
    strokeWidth: 1,
    highlighterWidth: 1,
    linePattern: LinePatternType.Solid,
    pointSize: 1,
    lineColor: 'red',
    highlighterColor: 'blue',
    transparency: 1,
    pointColor: 'red',
    fillColor: 'blue',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        StylesService,
        { provide: ANNOTATIONS_BASE_URI, useFactory: () => 'http://annotations.service' },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(StylesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCompanyStyles', () => {
    it('should call the styles service GET endpoint for styles with no job id and no region set', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.getCompanyStyles(null).subscribe((result) => {
        expect(result).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({
        url: `${annotationsStylesURI}/styles?jobId=null&region=null`,
        method: 'GET',
      });
      expect(req.request.method).toEqual('GET');
      req.flush([STYLE_MOCK]);
    });

    it('should call the styles service GET endpoint for styles with no job id and region set', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.getCompanyStyles('US').subscribe((result) => {
        expect(result).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({
        url: `${annotationsStylesURI}/styles?jobId=null&region=US`,
        method: 'GET',
      });
      expect(req.request.method).toEqual('GET');
      req.flush([STYLE_MOCK]);
    });
  });

  describe('getJobStyles', () => {
    it('should call the styles service GET endpoint for job styles', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.getJobStyles('test-job-id').subscribe((result) => {
        expect(result).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({
        url: `${annotationsStylesURI}/styles?jobId=test-job-id`,
        method: 'GET',
      });
      expect(req.request.method).toEqual('GET');
      req.flush([STYLE_MOCK]);
    });
  });

  describe('createStyle', () => {
    it('should call the styles service PUT endpoint', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.createOrReplaceStyle(STYLE_MOCK).subscribe((style) => {
        expect(style).toEqual({
          id: 'style-id-created',
          ...STYLE_MOCK,
        });
        done();
      });

      const req = httpTestingController.expectOne({ url: `${annotationsStylesURI}/styles`, method: 'PUT' });
      expect(req.request.body).toEqual(STYLE_MOCK);
      expect(req.request.method).toEqual('PUT');
      req.flush({
        id: 'style-id-created',
        ...STYLE_MOCK,
      });
    });
  });

  describe('deleteStyle', () => {
    it('should call the delete style service endpoint', () => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      const results = [];

      service.deleteStyle('123').subscribe((result) => results.push(result));

      const req = httpTestingController.expectOne(`${annotationsStylesURI}/styles/123`);
      expect(req.request.method).toEqual('DELETE');
    });
  });

  describe('copyCompanyStylesToJob', () => {
    it('should call the styles service POST endpoint', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.copyCompanyStylesToJob('job-id', Industry.Electrical).subscribe((data) => {
        expect(data).toEqual({
          styles: [STYLE_MOCK],
          stylesMap: { oldStyleId: 'newStyleId' },
        });
        done();
      });

      const req = httpTestingController.expectOne({
        url: `${annotationsStylesURI}/styles/copy`,
        method: 'POST',
      });
      expect(req.request.body).toEqual({ fromCompany: true, toJobId: 'job-id', industry: Industry.Electrical });
      expect(req.request.method).toEqual('POST');
      req.flush({
        styles: [STYLE_MOCK],
        stylesMap: { oldStyleId: 'newStyleId' },
      });
    });
  });

  describe('copyStylesToJob', () => {
    it('should call the styles service copy endpoint', (done) => {
      const annotationsStylesURI = TestBed.inject(ANNOTATIONS_BASE_URI);
      service.copyStylesToJob(['company-style-id'], 'job-id').subscribe((data) => {
        expect(data).toEqual({ styles: [STYLE_MOCK], stylesMap: { oldStyleId: 'newStyleId' } });
        done();
      });

      const req = httpTestingController.expectOne({
        url: `${annotationsStylesURI}/styles/copy`,
        method: 'POST',
      });
      expect(req.request.body).toEqual({ fromStyleIds: ['company-style-id'], toJobId: 'job-id' });
      expect(req.request.method).toEqual('POST');
      req.flush({ styles: [STYLE_MOCK], stylesMap: { oldStyleId: 'newStyleId' } });
    });
  });
});
