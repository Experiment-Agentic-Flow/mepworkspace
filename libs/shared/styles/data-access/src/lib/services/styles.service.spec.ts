import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { StylesService } from './styles.service';
import { StylesConfig } from '../config/stylesConfig';

describe('StylesService', () => {
  let httpTestingController: HttpTestingController;
  let config: StylesConfig;
  let service: StylesService;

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

  describe('getStyles', () => {
    it('should call the styles service GET endpoint', () => {
      const results = [];

      service.getStyles().subscribe((result) => results.push(result));

      const req = httpTestingController.expectOne('http://styles.service/styles');
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('createStyle', () => {
    it('should call the styles service POST endpoint', () => {
      const mockStyle = <any>{ name: { payload: 'sample' } };
      const results = [];

      service.createStyle(mockStyle).subscribe((result) => results.push(result));

      const req = httpTestingController.expectOne('http://styles.service/styles');
      expect(req.request.method).toEqual('POST');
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

      service.deleteStyle('123').subscribe(result => results.push(result));

      const req = httpTestingController.expectOne('http://styles.service/styles/123')
      expect(req.request.method).toEqual('DELETE');
    });
  });
});
