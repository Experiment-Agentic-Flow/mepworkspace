import { TestBed } from '@angular/core/testing';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { BidBreakdownService } from './bid-breakdown.service';

describe('BidBreakdownService', () => {
  let service: BidBreakdownService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BidBreakdownService],
    });

    service = TestBed.inject(BidBreakdownService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getBidBreakdownDefinitions()', () => {
    it('should return an observable of bid breakdown items', (done) => {
      service.getBidBreakdownDefinitions().subscribe((items: BidBreakdownDefinition[]) => {
        expect(items).toBeDefined();
        expect(Array.isArray(items)).toBe(true);
        expect(items.length).toBe(3);
        done();
      });
    });
  });
});
