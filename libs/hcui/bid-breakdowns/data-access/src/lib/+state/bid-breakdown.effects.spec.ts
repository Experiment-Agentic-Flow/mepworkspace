import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { BidBreakdownEffects } from './bid-breakdown.effects';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import { BidBreakdownItem } from '@hcworkspace/hcui/bid-breakdowns/model';
import { Action } from '@ngrx/store';

describe('BidBreakdownEffects', () => {
  let actions$: Observable<Action>;
  let effects: BidBreakdownEffects;
  let bidBreakdownService: jest.Mocked<BidBreakdownService>;

  const mockBidBreakdowns: BidBreakdownItem[] = [
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: 'System',
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
  ];

  beforeEach(() => {
    const bidBreakdownServiceMock = {
      getBidBreakdowns: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownEffects,
        provideMockActions(() => actions$),
        { provide: BidBreakdownService, useValue: bidBreakdownServiceMock },
      ],
    });

    effects = TestBed.inject(BidBreakdownEffects);
    bidBreakdownService = TestBed.inject(BidBreakdownService) as jest.Mocked<BidBreakdownService>;
  });

  describe('loadBidBreakdowns$', () => {
    it('should dispatch bidBreakdownsLoaded on success', (done) => {
      bidBreakdownService.getBidBreakdowns.mockReturnValue(of(mockBidBreakdowns));
      actions$ = of(BidBreakdownActions.loadBidBreakdowns());

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns })
        );
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalled();
        done();
      });
    });

    it('should dispatch bidBreakdownsLoadError on failure', (done) => {
      const error = { message: 'Network error' };
      bidBreakdownService.getBidBreakdowns.mockReturnValue(throwError(() => error));
      actions$ = of(BidBreakdownActions.loadBidBreakdowns());

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoadError({ error }));
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalled();
        done();
      });
    });
  });
});
