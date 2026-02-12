import { TestBed } from '@angular/core/testing';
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

  describe('getBidBreakdowns', () => {
    it('should return observable of bid breakdowns', (done) => {
      service.getBidBreakdowns().subscribe((bidBreakdowns) => {
        expect(bidBreakdowns).toBeDefined();
        expect(Array.isArray(bidBreakdowns)).toBe(true);
        expect(bidBreakdowns.length).toBeGreaterThan(0);
        expect(bidBreakdowns[0]).toHaveProperty('name');
        expect(bidBreakdowns[0]).toHaveProperty('unallocatedCost');
        expect(bidBreakdowns[0]).toHaveProperty('groupedBy');
        expect(bidBreakdowns[0]).toHaveProperty('roundTotal');
        expect(bidBreakdowns[0]).toHaveProperty('autoAllocationMethod');
        done();
      });
    });

    it('should return mock data', (done) => {
      service.getBidBreakdowns().subscribe((bidBreakdowns) => {
        expect(bidBreakdowns.length).toBe(3);
        expect(bidBreakdowns[0].name).toBe('System');
        expect(bidBreakdowns[1].name).toBe('Unit');
        expect(bidBreakdowns[2].name).toBe('System - Unit');
        done();
      });
    });
  });

  describe('bidBreakdowns signal', () => {
    it('should provide readonly signal', () => {
      const signal = service.bidBreakdowns;
      expect(signal).toBeDefined();
      expect(signal()).toHaveLength(3);
    });
  });
});
