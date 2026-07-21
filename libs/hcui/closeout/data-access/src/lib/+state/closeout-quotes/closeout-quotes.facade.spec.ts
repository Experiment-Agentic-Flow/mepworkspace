import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import * as CloseoutQuotesActions from './closeout-quotes.actions';
import { provideMockActions } from '@ngrx/effects/testing';
import { CloseoutQuotesFacade } from './closeout-quotes.facade';
import { CloseoutState } from '../closeout.reducer';
import { CloseoutQuote } from '../../models/closeout-quote';
import { CloseoutService } from '../../services/closeout.service';
import { ReplaySubject } from 'rxjs';

interface TestSchema {
  closeouts: CloseoutState;
}

describe('CloseoutQuotesFacade', () => {
  let actions$: ReplaySubject<any>;
  let facade: CloseoutQuotesFacade;
  let store: Store<TestSchema>;

  beforeEach(() => {
    @NgModule({
      imports: [
        //StoreModule.forFeature('closeout', closeoutReducer, { initialState: initialCloseoutState }),
      ],
      providers: [CloseoutQuotesFacade, { provide: CloseoutService, useValue: {} }, provideMockActions(() => actions$)],
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule] });

    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    store = TestBed.inject(Store);
    facade = TestBed.inject(CloseoutQuotesFacade);
  });
  //Quotes
  describe('update quotes', () => {
    it('startQuotesSignalR() should dispatch createQuotesSignalR', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.startQuotesSignalR('estId');
      expect(spy).toHaveBeenCalledWith(CloseoutQuotesActions.createQuotesSignalR({ estimateId: 'estId' }));
    });

    describe('quoteUpdatedFailure$', () => {
      it('should expose a failure stream that emits when any quote update fails', () => {
        const emits = [];
        facade.quoteUpdatedFailure$.subscribe((action) => emits.push(action));

        // Act: simulate various update failures
        actions$.next(CloseoutQuotesActions.updateQuotesDetailsFailure({ quoteId: 'quoteId', error: 'details error' }));
        actions$.next(CloseoutQuotesActions.updateQuoteCostFailure({ quoteId: 'quoteId', error: 'cost error' }));
        actions$.next(
          CloseoutQuotesActions.updateQuoteCostAdjustmentFailure({ quoteId: 'quoteId', error: 'cost adj error' })
        );
        actions$.next(CloseoutQuotesActions.updateQuoteTaxFailure({ quoteId: 'quoteId', error: 'tax error' }));
        actions$.next(
          CloseoutQuotesActions.updateQuoteOverheadFailure({ quoteId: 'quoteId', error: 'overhead error' })
        );
        actions$.next(CloseoutQuotesActions.updateQuoteMarkupFailure({ quoteId: 'quoteId', error: 'markup error' }));

        // Assert: each emission should only contain the quoteId
        expect(emits).toEqual([
          { quoteId: 'quoteId' },
          { quoteId: 'quoteId' },
          { quoteId: 'quoteId' },
          { quoteId: 'quoteId' },
          { quoteId: 'quoteId' },
          { quoteId: 'quoteId' },
        ]);
      });
    });

    it('updateQuoteCost() should dispatch updateQuoteCost', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteCost('estId', 'quoteId', 100);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteCost({ estimateId: 'estId', quoteId: 'quoteId', cost: 100 })
      );
    });

    it('updateQuoteTax() should dispatch updateQuoteTax', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteTax('estId', 'quoteId', 100);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteTax({ estimateId: 'estId', quoteId: 'quoteId', tax: 100 })
      );
    });

    it('updateQuoteMarkup() should dispatch updateQuoteMarkup', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteMarkup('estId', 'quoteId', 100);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteMarkup({ estimateId: 'estId', quoteId: 'quoteId', markup: 100 })
      );
    });

    it('updateQuoteOverhead() should dispatch updateQuoteOverhead', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteOverhead('estId', 'quoteId', 100);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteOverhead({ estimateId: 'estId', quoteId: 'quoteId', overhead: 100 })
      );
    });

    it('updateQuoteCostAdjustment() should dispatch updateQuoteCostAdjustment with percent', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteCostAdjustment('estId', 'quoteId', 10);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteCostAdjustment({
          estimateId: 'estId',
          quoteId: 'quoteId',
          costAdjPercent: 10,
          costAdjAmount: undefined,
        })
      );
    });

    it('updateQuoteCostAdjustment() should dispatch updateQuoteCostAdjustment with amount', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.updateQuoteCostAdjustment('estId', 'quoteId', undefined, 100);
      expect(spy).toHaveBeenCalledWith(
        CloseoutQuotesActions.updateQuoteCostAdjustment({
          estimateId: 'estId',
          quoteId: 'quoteId',
          costAdjPercent: undefined,
          costAdjAmount: 100,
        })
      );
    });

    it('should expose a success stream that emits when a quote cost has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', cost: 100, netCost: 90, quoteTotal: 110 };
      facade.quoteCostUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        CloseoutQuotesActions.updateQuoteCostSuccess({ quoteId: 'quoteId', cost: 100, netCost: 90, quoteTotal: 110 })
      );

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });

    it('should expose a success stream that emits when a quote markup has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', markup: 100, netCost: 90, quoteTotal: 110 };
      facade.quoteMarkupUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        CloseoutQuotesActions.updateQuoteMarkupSuccess({
          quoteId: 'quoteId',
          markup: 100,
          netCost: 90,
          quoteTotal: 110,
        })
      );

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });

    it('should expose a success stream that emits when a quote overhead has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', overhead: 100, netCost: 90, quoteTotal: 110 };
      facade.quoteOverheadUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        CloseoutQuotesActions.updateQuoteOverheadSuccess({
          quoteId: 'quoteId',
          overhead: 100,
          netCost: 90,
          quoteTotal: 110,
        })
      );

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });

    it('should expose a success stream that emits when a quote tax has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', tax: 100, netCost: 90, quoteTotal: 110 };
      facade.quoteTaxUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        CloseoutQuotesActions.updateQuoteTaxSuccess({ quoteId: 'quoteId', tax: 100, netCost: 90, quoteTotal: 110 })
      );

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });

    it('should expose a success stream that emits when a quote cost adjustment has been updated', () => {
      const emits = [];
      const updatedQuote = { quoteId: 'quoteId', costAdjPercent: 10, costAdjAmount: 100, netCost: 90, quoteTotal: 110 };
      facade.quoteCostAdjustmentUpdatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(
        CloseoutQuotesActions.updateQuoteCostAdjustmentSuccess({
          quoteId: 'quoteId',
          costAdjPercent: 10,
          costAdjAmount: 100,
          netCost: 90,
          quoteTotal: 110,
        })
      );

      // Assert
      expect(emits[0]).toEqual(updatedQuote);
    });

    it('disconnectQuotesSignalR() should dispatch disconnectQuotesSignalR', () => {
      const spy = jest.spyOn(store, 'dispatch');
      facade.disconnectQuotesSignalR('estId');
      expect(spy).toHaveBeenCalledWith(CloseoutQuotesActions.disconnectQuotesSignalR({ estimateId: 'estId' }));
    });

    describe('updateQuoteDetails()', () => {
      it('should dispatch updateQuotesDetails', () => {
        const spy = jest.spyOn(store, 'dispatch');
        facade.updateQuotesDetails('quoteId', 'desc', 'supplier');
        expect(spy).toHaveBeenCalledWith(
          CloseoutQuotesActions.updateQuotesDetails({ quoteId: 'quoteId', description: 'desc', supplier: 'supplier' })
        );
      });

      it('should expose a success stream that emits when quote details have been updated', () => {
        const emits = [];
        const updatedDetails = { quoteId: 'quoteId', description: 'desc', supplier: 'supplier' };
        facade.quoteDetailsUpdatedSuccess$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(
          CloseoutQuotesActions.updateQuotesDetailsSuccess({
            quoteId: 'quoteId',
            description: 'desc',
            supplier: 'supplier',
          })
        );

        // Assert
        expect(emits[0]).toEqual(updatedDetails);
      });

      it('should expose a failure stream that emits an error when quote details update fails', () => {
        const emits = [];
        facade.quoteDetailsUpdatedFailure$.subscribe((action) => emits.push(action));

        // Act
        actions$.next(CloseoutQuotesActions.updateQuotesDetailsFailure({ quoteId: 'quoteId', error: 'details error' }));

        // Assert
        expect(emits[0]).toEqual({ quoteId: 'quoteId' });
      });
    });
  });

  describe('loadQuotes', () => {
    it('should dispatch an action containing the estimateId', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadQuotes('estimateId');

      expect(dispatchSpy).toHaveBeenCalledWith(CloseoutQuotesActions.loadQuotes({ estimateId: 'estimateId' }));
    });

    it('should expose a success stream that emits the quotes that have successfully loaded', () => {
      const emits = [];
      const loadedQuotes = [{ description: 'quote-1' }, { description: 'quote-2' }] as CloseoutQuote[];
      facade.quoteLoadedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.loadQuotesSuccess({ quotes: loadedQuotes }));

      // Assert
      expect(emits[0]).toEqual(loadedQuotes);
    });

    it('should expose a failure stream that emits an error that failed to be created', () => {
      const emits = [];
      facade.quoteLoadedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.loadQuotesFailure({ error: 'error' }));

      // Assert
      expect(emits[0]).toEqual('error');
    });
  });

  describe('quoteCreated', () => {
    it('should dispatch an action containing the quote', () => {
      jest.spyOn(store, 'dispatch');
      const newQuote = { description: 'quote' } as CloseoutQuote;

      // Act
      facade.quoteCreated(newQuote);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(CloseoutQuotesActions.quoteCreated({ quote: newQuote }));
    });

    it('should expose a success stream that emits the quote that was successfully created', () => {
      const emits = [];
      const createdQuote = { description: 'quote' } as CloseoutQuote;
      facade.quoteCreatedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.quoteCreatedSuccess({ quote: createdQuote }));

      // Assert
      expect(emits[0]).toEqual(createdQuote);
    });

    it('should expose a failure stream that emits an error that failed to be created', () => {
      const emits = [];
      facade.quoteCreatedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.quoteCreatedFailure({ quoteId: 'quoteId', error: 'creation error' }));

      // Assert
      expect(emits[0]).toEqual({ quoteId: 'quoteId' });
    });
  });

  describe('quoteDeleted', () => {
    it('should dispatch an action containing the estimateId and quoteId', () => {
      const spy = jest.spyOn(store, 'dispatch');

      // Act
      facade.quoteDeleted('estId', 'quoteId');

      // Assert
      expect(spy).toHaveBeenCalledWith(CloseoutQuotesActions.quoteDeleted({ estimateId: 'estId', quoteId: 'quoteId' }));
    });

    it('should expose a success stream that emits the quoteId that was successfully deleted', () => {
      const emits = [];
      facade.quoteDeletedSuccess$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.quoteDeletedSuccess({ quoteId: 'quoteId' }));

      // Assert
      expect(emits[0]).toEqual({ quoteId: 'quoteId' });
    });

    it('should expose a failure stream that emits an error when deletion fails', () => {
      const emits = [];
      facade.quoteDeletedFailure$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(CloseoutQuotesActions.quoteDeletedFailure({ quoteId: 'quoteId', error: 'deletion error' }));

      // Assert
      expect(emits[0]).toEqual({ quoteId: 'quoteId' });
    });
  });
});
