import { EstimateLineItem } from '../models/estimate-line-item';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { EstimateLineItemService } from './estimate-line-item.service';

describe('EstimateLineItemService', () => {
  const config: EstimateTakeoffConfig = <any>{};

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EstimateLineItemService, { provide: EstimateTakeoffConfig, useFactory: () => config }]
    })
  );

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  it('addItem() should POST the estimateItem object by calling the /estimatelineitem endpoint', fakeAsync(() => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const httpTestController: HttpTestingController = TestBed.inject(HttpTestingController);
    config.estimateLineItemURI = 'http://estimateItemUriTest';

    const emissions = [];
    const estimateItem: EstimateLineItem = <any>{};
    service.addItem(estimateItem).subscribe(result => emissions.push(result));

    const request = httpTestController.expectOne({
      url: config.estimateLineItemURI,
      method: 'POST'
    });
    request.flush(estimateItem);

    tick();

    expect(emissions[0]).toEqual(estimateItem);
    expect(request.request.method).toEqual('POST');
    expect(request.request.url).toEqual(config.estimateLineItemURI);
  }));
});
