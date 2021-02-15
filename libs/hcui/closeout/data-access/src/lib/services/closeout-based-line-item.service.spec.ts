import { TestBed } from '@angular/core/testing';

import { CloseoutBasedLineItemService } from './closeout-based-line-item.service';

describe('CloseoutBasedLineItemService', () => {
  let service: CloseoutBasedLineItemService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CloseoutBasedLineItemService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
