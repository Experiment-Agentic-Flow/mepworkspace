import { TestBed, waitForAsync, inject } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { EstimateItemService } from './estimate-items.service';
import { MEPAuditViewEstimateItemDto } from '../models/dto/estimate-item';
import { EstimateItemDeleteRequest, EstimateItemBatchDeleteRequest } from '../+state/estimate-items/estimate-items.actions';
import { EstimatesConfig } from '../config/estimate.config';
import { JsonPatch } from "@hcworkspace/ecui/twine-persist"
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { CurdServiceStub } from 'libs/ecui/utils-common/src/lib/test/test-helper';

const config: EstimatesConfig = <any>{
  takeoffURI: 'https://dev-takeoffTest',
  batchTakeoffURI: 'https://dev-takeoffTest'
 };

describe(EstimateItemService.name, () => {
  const estimateItem = (
    groupId: string,
    groupOrder: number = 0,
    itemId: string = '',
    auditType: string = 'Takeoff',
    primaryPayload: string = '[]',
    secondaryPayload: string = '',
    payload = null
  ): MEPAuditViewEstimateItemDto => ({
    groupId,
    groupOrder,
    itemId,
    auditType,
    primaryPayload,
    secondaryPayload,
    payload
  });

  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientModule, HttpClientTestingModule],
    providers: [{ provide: EstimatesConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    expect(service).toBeTruthy();
  });

  it('should check getById', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const estimateItems = [estimateItem('1'), estimateItem('2', 1, '1')];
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
    expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  });

  it('should check add', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(Object.getPrototypeOf(localStorage), 'getItem').withArgs('languageId').and.returnValue('de' as any)

    const results = [];
    const estimateItems = [estimateItem('1'), estimateItem('2', 1, '1')];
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
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('de');
  });

  it('can delete', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(Object.getPrototypeOf(localStorage), 'getItem').withArgs('languageId').and.returnValue('de' as any)

    const results = [];
    const request: EstimateItemDeleteRequest = {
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
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('de');
  });

  it('should update', waitForAsync(inject([EstimateItemService, HttpTestingController],
    (service: EstimateItemService, backend: HttpTestingController) => {
        const patch = new JsonPatch();
        patch.replace("name", "Name");

        service.update("1", patch).subscribe(() => { });

        const req = backend.expectOne(`${config.takeoffURI}/records/1`);
        expect(req.request.method).toBe("PATCH");
        // Flush anything but undefined
        req.flush(null);
    })));

  it('should check batchadd', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(Object.getPrototypeOf(localStorage), 'getItem').withArgs('languageId').and.returnValue('de' as any)

    const results = [];
    const estimateItems = [estimateItem('1'), estimateItem('2', 1, '1')];
    service.batchaddOldTakeoffService(estimateItems).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(`${config.takeoffURI}/records/batchsave`);
    testRequest.flush(estimateItems);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    /*expect(results[0].length).toBe(2);
    expect(results[0][0].groupId).toBe('1');
    expect(results[0][0].auditType).toBe('Takeoff');
    expect(results[0][1].groupId).toBe('2');
    expect(results[0][1].groupOrder).toBe(1);
    expect(results[0][1].itemId).toBe('1');*/
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(`${config.takeoffURI}/records/batchsave`);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('de');
  });

  it('can batchdelete', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(Object.getPrototypeOf(localStorage), 'getItem').withArgs('languageId').and.returnValue('de' as any)

    const results = [];
    const request: EstimateItemBatchDeleteRequest = {
      itemIds: ['1'],
      estimateId: '2'
    };
    service.batchdelete(request).subscribe(result => {
      results.push(result);
    })

    const url = `${config.takeoffURI}/records/batchdelete/${request.estimateId}`;
    const testRequest = httpTestingController.expectOne(url);
    testRequest.flush({ isDeleted: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    //expect(results[0].isDeleted).toBeTruthy();
    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(url);
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('de');
  });

  it('should check getByEstimateId', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const results = [];
    const estimateItems = [new EstimateItem('1','1'), new EstimateItem('1','2')];
    service.getByEstimateId('1').subscribe(result => {
      results.push(result);
    })
    const testRequest = httpTestingController.expectOne(`${config.estimateItemURI}/EstimateItem/EstimateItems/1`);
    testRequest.flush(estimateItems);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/EstimateItem/EstimateItems/1`);
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
    expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  });
});

export class EstimateItemServiceStub extends CurdServiceStub {
  private static theStub = new EstimateItemServiceStub();

  static provide() {
      // Can use instances instead
      return { provide: EstimateItemService, useFactory: () => EstimateItemServiceStub.theStub };
  }

  // add is also for update
  static spyAdd(stub: EstimateItemService, returnValue: any = {auditList: {}}) { return spyOn(stub, 'add').and.returnValue(of(returnValue) as any) }
  static spyDelete(stub: EstimateItemService, returnValue: boolean) { return spyOn(stub, 'delete').and.returnValue(of(returnValue) as any) }

  batchaddOldTakeoffService(values: MEPAuditViewEstimateItemDto[]) { return of() }
  batchdelete(request: EstimateItemBatchDeleteRequest) { return of(true) }
  addEstimateItems(value: string[]) { return of([]) }
  getByEstimateId(estimateId: string) { return of([]) }
}
