import { TestBed } from '@angular/core/testing';
import { HttpClientModule, HttpHeaders } from "@angular/common/http"

import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '../../config/models/TwinePersistConfig';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { EstimateItemService } from './estimate-items.service';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { EstiateItemDeleteRequest } from '../../+state/estimate-items/estimate-items.actions';

const config: TwinePersistConfig = <any>{ takeoffURI: 'https://dev-takeOffTest' };

describe(EstimateItemService.name, () => {
  let estimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = ''
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload
  });

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: TwinePersistConfigService, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: EstimateItemService = TestBed.get(EstimateItemService);
    expect(service).toBeTruthy();
  });

  it('should check getById', () => {
    const service: EstimateItemService = TestBed.get(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    let results = [];
    let estimateItems = [estimateItem('1'), estimateItem('2', 1, '1')];
    service.getById('1').subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.takeoffURI}/records/1`);
    testRequest.flush(estimateItems);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].groupId).toBe('1');
    expect(results[0][0].primaryPayload).toBe('[]');
    expect(results[0][1].groupId).toBe('2');
    expect(results[0][1].groupOrder).toBe(1);
    expect(results[0][1].itemId).toBe('1');
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.takeoffURI}/records/1`);
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
    expect(testRequest.request.headers.get('X-Application')).toEqual('TWINE');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  });

  it('should check add', () => {
    const service: EstimateItemService = TestBed.get(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX')

    let results = [];
    let estimateItems = [estimateItem('1'), estimateItem('2', 1, '1')];
    service.add(estimateItems[0]).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.takeoffURI}/records`);
    testRequest.flush(estimateItems);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].length).toBe(2);
    expect(results[0][0].groupId).toBe('1');
    expect(results[0][0].auditType).toBe('Takeoff');
    expect(results[0][1].groupId).toBe('2');
    expect(results[0][1].groupOrder).toBe(1);
    expect(results[0][1].itemId).toBe('1');
    expect(testRequest.request.method).toEqual('PUT');
    expect(testRequest.request.url).toEqual(`${config.takeoffURI}/records`);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl-SX');
  });

  it('can delete', () => {
    const service: EstimateItemService = TestBed.get(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX')

    let results = [];
    const request: EstiateItemDeleteRequest = {
      itemId: '1',
      estimateId: '2'
    };
    service.delete(request).subscribe(result => {
      results.push(result);
    })

    const url = `${config.takeoffURI}/records/${request.estimateId}/${request.itemId}`;
    const testRequest = httpTestingController.expectOne(url);
    testRequest.flush({ isDeleted: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isDeleted).toBeTruthy();
    expect(testRequest.request.method).toEqual('DELETE');
    expect(testRequest.request.url).toEqual(url);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('nl-SX');
  });

  // TODO: Update
});
