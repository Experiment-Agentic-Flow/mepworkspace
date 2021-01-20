import { TestBed } from '@angular/core/testing';

import { EstimateLineItemService } from './estimate-line-item.service';

describe('EstimateLineItemService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.get(EstimateLineItemService);
    expect(service).toBeTruthy();
  });
});
