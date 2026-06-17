import { TestBed } from '@angular/core/testing';
import { BidBreakdown, BidBreakdownDefinition, CalculationStatus } from '@hcworkspace/hcui/bid-breakdowns/model';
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
      id: '1',
      estimateId: 'est-1',
      name: 'System',
      groupedBy: ['System'],
      roundTotal: 10,
      autoAllocationMethod: 'Labour',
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

  describe('loadBidBreakdownDefinitions$', () => {
    it('should dispatch bidBreakdownDefinitionsLoaded on success', (done) => {
      actions$ = of(BidBreakdownActions.loadBidBreakdownDefinitions());
      jest.spyOn(bidBreakdownService, 'getBidBreakdownDefinitions').mockReturnValue(of(mockBidBreakdowns));
      effects.loadBidBreakdownDefinitions$.subscribe((action) => {
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownDefinitionsLoaded({ bidBreakdownDefinitions: mockBidBreakdowns })
        );
        expect(bidBreakdownService.getBidBreakdownDefinitions).toHaveBeenCalled();
        done();
      });
    });

    it('should dispatch bidBreakdownDefinitionsLoadError on failure', (done) => {
      const error = { message: 'Network error' };
      jest.spyOn(bidBreakdownService, 'getBidBreakdownDefinitions').mockReturnValue(throwError(() => error));
      actions$ = of(BidBreakdownActions.loadBidBreakdownDefinitions());

      effects.loadBidBreakdownDefinitions$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownDefinitionsLoadError({ error }));
        expect(bidBreakdownService.getBidBreakdownDefinitions).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('loadBidBreakdowns$', () => {
    const bidBreakdownDefinitionId = 'def-1';
    const mockBidBreakdowns: BidBreakdown[] = [
      {
        id: 'bd-1',
        description: 'Test Breakdown',
      },
    ];

    it('should dispatch bidBreakdownsLoaded on success', (done) => {
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(of(mockBidBreakdowns));

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdowns }));
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalledWith(bidBreakdownDefinitionId);
        done();
      });
    });

    it('should dispatch bidBreakdownsLoadError on failure', (done) => {
      const error = { message: 'Network error' };
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(throwError(() => error));
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.bidBreakdownsLoadError({ error }));
        expect(bidBreakdownService.getBidBreakdowns).toHaveBeenCalledWith(bidBreakdownDefinitionId);
        done();
      });
    });
  });

  describe('forceCalculation$', () => {
    it('should dispatch forceCalculationSuccess on success', (done) => {
      actions$ = of(BidBreakdownActions.forceCalculation());
      jest.spyOn(bidBreakdownService, 'forceCalculation').mockReturnValue(of([]));

      effects.forceCalculation$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.forceCalculationSuccess());
        expect(bidBreakdownService.forceCalculation).toHaveBeenCalled();
        done();
      });
    });

    it('should dispatch forceCalculationFailed on failure', (done) => {
      actions$ = of(BidBreakdownActions.forceCalculation());
      jest.spyOn(bidBreakdownService, 'forceCalculation').mockReturnValue(throwError(() => new Error('error')));

      effects.forceCalculation$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.forceCalculationFailed());
        expect(bidBreakdownService.forceCalculation).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('getCalculationStatus$', () => {
    const mockStatus: CalculationStatus = { estimateId: 'est-1', currentState: 'Completed' };

    it('should dispatch getCalculationStatusSuccess on success', (done) => {
      actions$ = of(BidBreakdownActions.getCalculationStatus());
      jest.spyOn(bidBreakdownService, 'getCalculationStatus').mockReturnValue(of(mockStatus));

      effects.getCalculationStatus$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.getCalculationStatusSuccess({ status: mockStatus }));
        expect(bidBreakdownService.getCalculationStatus).toHaveBeenCalled();
        done();
      });
    });

    it('should dispatch getCalculationStatusFailed on failure', (done) => {
      actions$ = of(BidBreakdownActions.getCalculationStatus());
      jest.spyOn(bidBreakdownService, 'getCalculationStatus').mockReturnValue(throwError(() => new Error('error')));

      effects.getCalculationStatus$.subscribe((action) => {
        expect(action).toEqual(BidBreakdownActions.getCalculationStatusFailed());
        expect(bidBreakdownService.getCalculationStatus).toHaveBeenCalled();
        done();
      });
    });
  });
});
