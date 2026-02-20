import { TestBed } from '@angular/core/testing';
import { BidBreakdownViewGridConfig } from './bid-breakdown-view-grid-config';

describe('BidBreakdownViewGridConfig', () => {
  let service: BidBreakdownViewGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BidBreakdownViewGridConfig],
    });
    service = TestBed.inject(BidBreakdownViewGridConfig);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
