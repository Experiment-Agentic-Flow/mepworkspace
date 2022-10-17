import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StylesService } from './styles.service';
import { StylesConfig } from '../config/stylesConfig';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

describe('StylesService', () => {
  let httpTestingController: HttpTestingController;
  let config: StylesConfig;
  let service: StylesService;
  let mockStyle: Style;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [StylesService, { provide: StylesConfig, useValue: {} }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    config = TestBed.inject(StylesConfig);
    config.annotationsStylesURI = 'http://styles.service';
    service = TestBed.inject(StylesService);

    mockStyle = <Style>{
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
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getStyles', () => {
    it('should call the styles service GET endpoint', (done) => {
      service.getStyles().subscribe((result) => {
        expect(result).toEqual([mockStyle]);
        done();
      });

      const req = httpTestingController.expectOne({ url: 'http://styles.service/styles', method: 'GET' });
      expect(req.request.method).toEqual('GET');
      req.flush([mockStyle]);
    });
  });

  describe('createStyle', () => {
    it('should call the styles service POST endpoint', (done) => {
      service.createStyle(mockStyle).subscribe((style) => {
        expect(style).toEqual({
          id: 'style-id-created',
          ...mockStyle,
        });
        done();
      });

      const req = httpTestingController.expectOne({ url: 'http://styles.service/styles', method: 'POST' });
      expect(req.request.body).toEqual(mockStyle);
      expect(req.request.method).toEqual('POST');
      req.flush({
        id: 'style-id-created',
        ...mockStyle,
      });
    });
  });

  describe('updateStyle', () => {
    it('should call the styles service PUT endpoint', () => {
      const mockStyle = <any>{ name: { payload: 'sample' } };
      const results = [];

      service.updateStyle(mockStyle).subscribe((result) => results.push(result));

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
});
