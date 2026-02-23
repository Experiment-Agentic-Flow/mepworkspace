import { TestBed } from '@angular/core/testing';
import { BidBreakdownDefinition } from '@hcworkspace/hcui/bid-breakdowns/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { BidBreakdownService } from '../services/bid-breakdown.service';
import * as BidBreakdownActions from './bid-breakdown.actions';
import { BidBreakdownEffects } from './bid-breakdown.effects';

describe('BidBreakdownEffects', () => {
  let actions$: Observable<Action>;
  let effects: BidBreakdownEffects;
  let bidBreakdownService: BidBreakdownService;

  const mockBidBreakdowns: BidBreakdownDefinition[] = [
    {
      name: 'System',
      unallocatedCost: 9999,
      groupedBy: 'System',
      roundTotal: 10,
      autoAllocationMethod: 'Material',
    },
  ];

  beforeEach(() => {
    bidBreakdownService = MockService(BidBreakdownService);

    TestBed.configureTestingModule({
      providers: [
        BidBreakdownEffects,
        provideMockActions(() => actions$),
        { provide: BidBreakdownService, useValue: bidBreakdownService },
      ],
    });

    effects = TestBed.inject(BidBreakdownEffects);
  });

  describe('loadBidBreakdowns$', () => {
    it('should dispatch bidBreakdownsLoaded on success', (done) => {
      actions$ = of(BidBreakdownActions.loadBidBreakdowns());
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(of(mockBidBreakdowns));
      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns }));
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalled();
        done();
      });
    });

    it('should dispatch bidBreakdownsLoadError on failure', (done) => {
      const error = { message: 'Network error' };
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(throwError(() => error));
      actions$ = of(BidBreakdownActions.loadBidBreakdowns());

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoadError({ error }));
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalled();
        done();
      });
    });
  });
});
