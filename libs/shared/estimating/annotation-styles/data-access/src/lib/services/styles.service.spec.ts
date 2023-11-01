import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StylesService } from './styles.service';
import { StylesConfig } from '../config/stylesConfig';
import { IndustryType, LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

describe('StylesService', () => {
  let httpTestingController: HttpTestingController;
  let config: StylesConfig;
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
      imports: [HttpClientTestingModule],
      providers: [StylesService, { provide: StylesConfig, useValue: {} }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    config = TestBed.inject(StylesConfig);
    config.annotationsStylesURI = 'http://styles.service';
    service = TestBed.inject(StylesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCompanyStyles', () => {
    it('should call the styles service GET endpoint for company styles', (done) => {
      service.getCompanyStyles().subscribe((result) => {
        expect(result).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({ url: 'http://styles.service/styles/companyStyles', method: 'GET' });
      expect(req.request.method).toEqual('GET');
      req.flush([STYLE_MOCK]);
    });
  });

  describe('getJobStyles', () => {
    it('should call the styles service GET endpoint for job styles', (done) => {
      const JOB_ID_MOCK = 'job-id';
      service.getJobStyles(JOB_ID_MOCK).subscribe((result) => {
        expect(result).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({
        url: `http://styles.service/styles/jobStyles?jobId=${JOB_ID_MOCK}`,
        method: 'GET',
      });
      expect(req.request.method).toEqual('GET');
      req.flush([STYLE_MOCK]);
    });
  });

  describe('createStyle', () => {
    it('should call the styles service POST endpoint', (done) => {
      service.createStyle(STYLE_MOCK).subscribe((style) => {
        expect(style).toEqual({
          id: 'style-id-created',
          ...STYLE_MOCK,
        });
        done();
      });

      const req = httpTestingController.expectOne({ url: 'http://styles.service/styles', method: 'POST' });
      expect(req.request.body).toEqual(STYLE_MOCK);
      expect(req.request.method).toEqual('POST');
      req.flush({
        id: 'style-id-created',
        ...STYLE_MOCK,
      });
    });
  });

  describe('updateStyle', () => {
    it('should call the styles service PUT endpoint', () => {
      const results = [];

      service.updateStyle(STYLE_MOCK).subscribe((result) => results.push(result));

      const req = httpTestingController.expectOne('http://styles.service/styles');
      expect(req.request.method).toEqual('PUT');
    });
  });

  describe('deleteStyle', () => {
    it('should call the delete style service endpoint', () => {
      const results = [];

      service.deleteStyle('123').subscribe((result) => results.push(result));

      const req = httpTestingController.expectOne('http://styles.service/styles/123');
      expect(req.request.method).toEqual('DELETE');
    });
  });

  describe('copyCompanyStylesToJob', () => {
    it('should call the styles service POST endpoint', (done) => {
      service.copyCompanyStylesToJob('job-id', IndustryType.Electrical).subscribe((data) => {
        expect(data).toEqual({
          styles: STYLE_MOCK,
          stylesMap: { oldStyleId: 'newStyleId' },
        });
        done();
      });

      const req = httpTestingController.expectOne({
        url: 'http://styles.service/styles/copyCompanyStylesToJob',
        method: 'POST',
      });
      expect(req.request.body).toEqual({ jobId: 'job-id', industry: IndustryType.Electrical });
      expect(req.request.method).toEqual('POST');
      req.flush({
        styles: STYLE_MOCK,
        stylesMap: { oldStyleId: 'newStyleId' },
      });
    });
  });

  describe('addCompanyStylesToJob', () => {
    it('should call the styles service POST endpoint', (done) => {
      service.addCompanyStylesToJob(['company-style-id'], 'job-id').subscribe((data) => {
        expect(data).toEqual([STYLE_MOCK]);
        done();
      });

      const req = httpTestingController.expectOne({
        url: 'http://styles.service/styles/addCompanyStylesToJob',
        method: 'POST',
      });
      expect(req.request.body).toEqual({ companyStyleIds: ['company-style-id'], jobId: 'job-id' });
      expect(req.request.method).toEqual('POST');
      req.flush([STYLE_MOCK]);
    });
  });
});
