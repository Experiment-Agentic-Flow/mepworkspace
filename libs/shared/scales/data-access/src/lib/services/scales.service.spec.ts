
import { TestBed } from '@angular/core/testing';
import {HttpClientTestingModule, HttpTestingController} from '@angular/common/http/testing';
import {ScalesConfig} from '@hcworkspace/shared/scales/data-access';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  let httpTestingController: HttpTestingController;
  let config: ScalesConfig;
  let service: ScalesService;

  beforeEach(() => {
        TestBed.configureTestingModule({
          imports: [HttpClientTestingModule],
          providers: [
            ScalesService,
            {provide: ScalesConfig, useValue: {}}
          ],
        });

        httpTestingController = TestBed.inject(HttpTestingController);
        config = TestBed.inject(ScalesConfig);
        config.scalesURI = 'http://scales.service';
        service = TestBed.inject(ScalesService);
      }
  );

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getScales', () => {
    it('should call the scales service endpoint', () => {
      const results = [];

      service.getScales().subscribe(result => results.push(result));

      const req = httpTestingController.expectOne('http://scales.service')
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('createScale', () => {
    it('should call the scales service endpoint', () => {
      const mockScale =  <any>{ name: 'first' };
      const results = [];

      service.createScale(mockScale).subscribe(result => results.push(result));

      const req = httpTestingController.expectOne('http://scales.service')
      expect(req.request.method).toEqual('POST');
    });
  });

});
