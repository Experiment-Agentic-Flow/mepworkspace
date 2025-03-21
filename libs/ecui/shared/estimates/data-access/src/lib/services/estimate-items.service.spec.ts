import { TestBed, waitForAsync, inject } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { EstimateItemService } from './estimate-items.service';
import { MEPAuditViewEstimateItemDto } from '../models/dto/estimate-item';
import { EstimateItemDeleteRequest, EstimateItemBatchDeleteRequest } from '../+state/estimate-items/estimate-items.actions';
import { EstimatesConfig } from '../config/estimate.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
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

  it('should call getByAnnotationId', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    let result: boolean;
    const canUnlink = true;
    service.canUnlinkAnnotation('1', 'a-1').subscribe(canUnlink => {
      result = canUnlink;
    })
    const testRequest = httpTestingController.expectOne(`${config.estimateItemURI}/EstimateItem/EstimateItems/1/a-1`);
    testRequest.flush(canUnlink);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/EstimateItem/EstimateItems/1/a-1`);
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

  addEstimateItems(value: string[]) { return of([]) }
  getByEstimateId(estimateId: string) { return of([]) }
  canUnlinkAnnotation(estimateId: string, annotationId: string) { return of(false) }
}
