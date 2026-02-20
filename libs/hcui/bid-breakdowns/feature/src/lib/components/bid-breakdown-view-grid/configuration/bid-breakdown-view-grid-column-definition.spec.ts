import { TestBed } from '@angular/core/testing';
import { BidBreakdownViewGridColumnDefinition } from './bid-breakdown-view-grid-column-definition';

describe('BidBreakdownViewGridColumnDefinition', () => {
  let service: BidBreakdownViewGridColumnDefinition;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BidBreakdownViewGridColumnDefinition],
    });
    service = TestBed.inject(BidBreakdownViewGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
