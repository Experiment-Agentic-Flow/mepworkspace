import { TestBed } from '@angular/core/testing';
import { BidBreakdownItem } from '@hcworkspace/hcui/closeout/model';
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

  describe('getBidBreakdowns()', () => {
    it('should return an observable of bid breakdown items', (done) => {
      service.getBidBreakdowns().subscribe((items) => {
        expect(items).toBeDefined();
        expect(Array.isArray(items)).toBe(true);
        expect(items.length).toBe(3);
        done();
      });
    });
  });

  describe('bidBreakdowns', () => {
    it('should expose bid breakdown data as a readonly signal', () => {
      const items = service.bidBreakdowns();
      
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
      expect(items.length).toBe(3);
    });
  });
});
