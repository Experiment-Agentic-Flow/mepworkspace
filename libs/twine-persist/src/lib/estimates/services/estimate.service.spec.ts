import { TestBed } from '@angular/core/testing';
import { HttpClientModule, HttpHeaders } from "@angular/common/http"

import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { EstimateService } from './estimate.service';
import { EstimateDto } from 'apps/twineui/src/app/dto/estimate';

const config: TwinePersistConfig = <any>{ estimateURI: 'https://dev-estimateTest' };

describe(EstimateService.name, () => {
  let estimate = (
    id: string,
    name: string = '',
    estimatorName: string = '',
    createdDate: Date = undefined,
    modifiedDate: Date = undefined,
    customPayload: string = '',
    isDeleted: boolean = true
  ): EstimateDto => ({
    id,
    name: name || `name-${id}`,
    estimatorName,
    createdDate,
    modifiedDate,
    customPayload,
    isDeleted
  });

  let headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept-Language': 'en-US',
    'X-Application': 'TWINE'
  });
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    expect(service).toBeTruthy();
  });

  it('should check get', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let estimates = [estimate('1'), estimate('2', 'code')];
    service.get().subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.estimateURI}/list`);
    testRequest.flush(estimates);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].id).toBe('1');
    expect(results[0][0].name).toBe('name-1');
    expect(results[0][1].id).toBe('2');
    expect(results[0][1].name).toBe('code');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.estimateURI}/list`);
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
    expect(testRequest.request.headers.get('X-Application')).toEqual('TWINE');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  })

  it('should check getById', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let est = estimate('1', 'code', 'vijayabaskar');
    service.getById('1').subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.estimateURI}/1`);
    testRequest.flush(est);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('code');
    expect(results[0].estimatorName).toBe('vijayabaskar');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.estimateURI}/1`);
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
    expect(testRequest.request.headers.get('X-Application')).toEqual('TWINE');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  });

  it('should check add', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX')

    let results = [];
    let est = estimate('1', 'code', 'vijayabaskar', undefined, undefined, 'customPayload');
    service.add(est).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.estimateURI}`);
    testRequest.flush(est);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('code');
    expect(results[0].estimatorName).toBe('vijayabaskar');
    expect(results[0].customPayload).toBe('customPayload');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.estimateURI}`);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl-SX');
  });

  it('should check delete', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX')

    let results = [];
    service.delete('1').subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.estimateURI}/1`);
    testRequest.flush({ isDeleted: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isDeleted).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(`${config.estimateURI}/1`);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl-SX');
  });

  it('should check updated', () => {
    const service: EstimateService = TestBed.get(EstimateService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX')

    let results = [];
    let est = estimate('1', 'code', 'vijayabaskar', undefined, undefined, 'customPayload');
    service.update(est).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.estimateURI}`);
    testRequest.flush(est);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].id).toBe('1');
    expect(results[0].name).toBe('code');
    expect(results[0].estimatorName).toBe('vijayabaskar');
    expect(results[0].customPayload).toBe('customPayload');
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.estimateURI}`);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl-SX');
  });
});
