import { TestBed } from '@angular/core/testing';
import { BidBreakdownDefinition, BidBreakdownView } from '@hcworkspace/hcui/bid-breakdowns/model';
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
    const mockBidBreakdownViews: BidBreakdownView[] = [
      {
        description: 'Test Breakdown',
        total: 1000,
        totalPerQty: 100,
        quantity: 10,
        totalMaterialAndLabor: 800,
        material: 400,
        totalLaborHrs: 20,
        totalLabor: 400,
        labor: 300,
        laborHrs: 15,
        laborFact: 50,
        laborFactHrs: 3,
        indLabor: 50,
        indLaborHrs: 2,
        equipment: 50,
        genExp: 30,
        subcontractors: 20,
        quotes: 10,
        adjustments: 5,
        overhead: 40,
        markup: 45,
        materialPerQty: 40,
        totalLaborPerQty: 40,
        totalMaterialAndLaborPerQty: 80,
        equipmentPerQty: 5,
        genExpPerQty: 3,
        subcontractorsPerQty: 2,
        quotesPerQty: 1,
        overheadPerQty: 4,
        markupPerQty: 4.5,
        adjustmentsPerQty: 0.5,
      },
    ];

    it('should dispatch bidBreakdownsLoaded on success', (done) => {
      actions$ = of(BidBreakdownActions.loadBidBreakdowns({ bidBreakdownDefinitionId }));
      jest.spyOn(bidBreakdownService, 'getBidBreakdowns').mockReturnValue(of(mockBidBreakdownViews));

      effects.loadBidBreakdowns$.subscribe((action) => {
        expect(action).toEqual(
          BidBreakdownActions.bidBreakdownsLoaded({ bidBreakdowns: mockBidBreakdownViews })
        );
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
});
