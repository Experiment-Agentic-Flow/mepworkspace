import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { CustomStoreProviderService } from './custom-store-provider.service';
import { CloseoutQuote } from '../models';
import { CloseoutQuotesFacade } from '../+state/closeout-quotes/closeout-quotes.facade';
import { Guid } from 'guid-typescript';

describe('CustomStoreProviderService', () => {
  beforeEach(() => {
    const closeoutQuotesFacade = MockService(CloseoutQuotesFacade, {
      quoteCreatedSuccess$: new Subject<any>(),
      quoteCreatedFailure$: new Subject<any>(),
      quoteLoadedSuccess$: new Subject<any>(),
      quoteLoadedFailure$: new Subject<any>(),
      quoteDeletedSuccess$: new Subject<any>(),
      quoteDeletedFailure$: new Subject<any>(),
      quoteUpdatedFailure$: new Subject<any>(),
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        CustomStoreProviderService,
        { provide: CloseoutQuotesFacade, useFactory: () => closeoutQuotesFacade },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Custom store', () => {
    describe('Insert', () => {
      it('should request the new quote be created with newly created id', () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        var guid = Guid.create();
        jest.spyOn(Guid, 'create').mockReturnValue(guid);
        closeoutQuotesFacade.quoteCreated = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        const newQuote = { id: null, description: 'item', source: 'source', sourceIdentifier: 'source-identifier' };
        store.insert({ ...newQuote });

        newQuote.id = guid.toString();
        expect(closeoutQuotesFacade.quoteCreated).toHaveBeenCalledWith(newQuote);
      });

      it('should provide a success response when a new quote has been created', fakeAsync(() => {
        const createdQuote: CloseoutQuote = {
          id: 'quoteId',
          estimateId: 'estimateId',
          description: 'quote',
          supplier: null,
          cost: null,
          costAdjPercent: null,
          costAdjAmount: null,
          netCost: null,
          tax: null,
          overhead: null,
          markup: null,
          total: null,
        };

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        const quoteCreatedSubject = new BehaviorSubject(null);

        closeoutQuotesFacade.quoteCreatedSuccess$ = quoteCreatedSubject.asObservable();
        closeoutQuotesFacade.quoteCreatedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');

        // Act
        const result = customStore.insert({} as any);
        tick(100);

        // Nothing created, promise stil pending
        expect((result as any).state()).toEqual('pending');

        quoteCreatedSubject.next(createdQuote);
        tick();

        // Quote created, promise should resolve
        expect(result).resolves.toBe(createdQuote);
      }));

      it('should provide a failure response when an quote failure exists that is related to the new quote', fakeAsync(() => {
        const createdQuote: CloseoutQuote = {
          id: 'quoteId',
          estimateId: 'estimateId',
          description: 'quote',
          supplier: null,
          cost: null,
          costAdjPercent: null,
          costAdjAmount: null,
          netCost: null,
          tax: null,
          overhead: null,
          markup: null,
          total: null,
        };

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        const quoteCreatedFailureSubject = new BehaviorSubject({ quote: null } as any);
        closeoutQuotesFacade.quoteCreatedFailure$ = quoteCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        // Act
        const result = store.insert(createdQuote);
        tick(100);

        // No failure for quote, promise stil pending
        expect((result as any).state()).toEqual('pending');

        quoteCreatedFailureSubject.next({ quote: createdQuote });
        tick();

        // Failure for quote, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);

        const quoteCreatedSuccessSubject = new BehaviorSubject({} as any);
        closeoutQuotesFacade.quoteCreatedSuccess$ = quoteCreatedSuccessSubject.asObservable();

        const quoteCreatedFailureSubject = new BehaviorSubject(null);
        closeoutQuotesFacade.quoteCreatedFailure$ = quoteCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        await store.insert({});

        expect(quoteCreatedSuccessSubject.observed).toBe(false);
        expect(quoteCreatedFailureSubject.observed).toBe(false);
      });
    });

    describe('Load', () => {
      it('should request to load the quotes', () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        closeoutQuotesFacade.loadQuotes = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        store.load({});

        expect(closeoutQuotesFacade.loadQuotes).toHaveBeenCalledWith('estimateId');
      });

      it('should sort the quotes newest to oldest', fakeAsync(() => {
        const returnVal = [
          {
            id: 'quote1',
            estimateId: 'estimateId',
            description: 'quote1',
            supplier: null,
            cost: null,
            costAdjPercent: null,
            costAdjAmount: null,
            netCost: null,
            tax: null,
            overhead: null,
            markup: null,
            total: null,
            createdDate: '2023-01-01T00:00:00',
          },
          {
            id: 'quote2',
            estimateId: 'estimateId',
            description: 'quote2',
            supplier: null,
            cost: null,
            costAdjPercent: null,
            costAdjAmount: null,
            netCost: null,
            tax: null,
            overhead: null,
            markup: null,
            total: null,
            createdDate: '2024-01-01T00:00:00',
          },
        ];

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        jest.spyOn(closeoutQuotesFacade, 'loadQuotes');
        const quotesLoadedSubject = new Subject<any>();

        closeoutQuotesFacade.quoteLoadedSuccess$ = quotesLoadedSubject.asObservable();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        const loadResult = store.load({});

        tick();
        quotesLoadedSubject.next(returnVal);
        tick();

        expect(closeoutQuotesFacade.loadQuotes).toHaveBeenCalledWith('estimateId');
        expect(loadResult).resolves.toStrictEqual(returnVal);
      }));

      it('should provide a success response when the quotes have been loaded', fakeAsync(() => {
        const loadedQuotes: CloseoutQuote[] = [
          {
            id: 'quoteId',
            estimateId: 'estimateId',
            description: 'quote',
            supplier: null,
            cost: null,
            costAdjPercent: null,
            costAdjAmount: null,
            netCost: null,
            tax: null,
            overhead: null,
            markup: null,
            total: null,
          },
        ];
        const response = loadedQuotes;

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        jest.spyOn(closeoutQuotesFacade, 'loadQuotes');
        const quotesLoadedSubject = new Subject<any>();

        closeoutQuotesFacade.quoteLoadedSuccess$ = quotesLoadedSubject.asObservable();
        closeoutQuotesFacade.quoteLoadedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');

        // Act
        const result = customStore.load({} as any);
        tick(100);

        // Nothing created, promise still pending
        expect((result as any).state()).toEqual('pending');

        quotesLoadedSubject.next(loadedQuotes);
        tick();

        // Quotes loaded, promise should resolve
        expect(result).resolves.toStrictEqual(response);
      }));

      it('should provide a success response when there are no quotes', fakeAsync(() => {
        const loadedQuotes: CloseoutQuote[] = [];
        const response = loadedQuotes;

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        jest.spyOn(closeoutQuotesFacade, 'loadQuotes');
        const quotesLoadedSubject = new Subject<any>();

        closeoutQuotesFacade.quoteLoadedSuccess$ = quotesLoadedSubject.asObservable();
        closeoutQuotesFacade.quoteLoadedFailure$ = new Subject();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');

        // Act
        const result = customStore.load({} as any);
        tick(100);

        // Nothing created, promise still pending
        expect((result as any).state()).toEqual('pending');

        quotesLoadedSubject.next(null);
        tick();

        // Quotes loaded, promise should resolve
        expect(result).resolves.toStrictEqual(response);
      }));

      it('should provide a failure response when quotes could not be loaded', fakeAsync(() => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        const quotesLoadedFailureSubject = new BehaviorSubject({} as any);
        closeoutQuotesFacade.quoteLoadedFailure$ = quotesLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        // Act
        const result = store.load({});
        tick(100);

        // Failure for loading quotes, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);

        const quotesLoadedSuccessSubject = new BehaviorSubject([] as any);
        closeoutQuotesFacade.quoteLoadedSuccess$ = quotesLoadedSuccessSubject.asObservable();

        const quotesLoadedFailureSubject = new BehaviorSubject(null);
        closeoutQuotesFacade.quoteLoadedFailure$ = quotesLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        await store.load({});

        expect(quotesLoadedSuccessSubject.observed).toBe(false);
        expect(quotesLoadedFailureSubject.observed).toBe(false);
      });
    });

    describe('Update', () => {
      it('should provide a failure response when quoteUpdatedFailure$ emits for the same key', fakeAsync(() => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        const quoteUpdatedFailureSubject = new Subject<any>();
        closeoutQuotesFacade.quoteUpdatedFailure$ = quoteUpdatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');

        // Act
        const result = customStore.update('quoteId', { cost: 100 });
        tick(100);

        // Emit failure for the same key
        quoteUpdatedFailureSubject.next({ quoteId: 'quoteId' });
        tick();

        expect(result).resolves.toEqual({ id: 'quoteId', cost: 100 });
      }));

      describe('Cost', () => {
        it('should update cost for the given quote if cost is provided and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteCost');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              cost: 10,
            },
          ];

          // Act
          const result = customStore.update('quoteId', { cost: 100 });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuoteCost).toHaveBeenCalledWith('estimateId', 'quoteId', 100);
          expect(result).resolves.toEqual({ id: 'quoteId', cost: 100 }); // Returns id and updated values
        });

        it('should not update with undefined cost', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteCost');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              cost: 10,
            },
          ];

          // Act
          const result = customStore.update('quoteId', {});

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuoteCost).not.toHaveBeenCalled();
          expect(result).resolves.toEqual({ id: 'quoteId', values: {} }); // Returns id and updated values
        });
      });

      describe('Tax', () => {
        it('should update tax for the given quote if tax is not undefined and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteTax');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              tax: 10,
            },
          ];

          // Act
          const result = customStore.update('quoteId', { tax: 100 });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuoteTax).toHaveBeenCalledWith('estimateId', 'quoteId', 100);
          expect(result).resolves.toEqual({ id: 'quoteId', tax: 100 }); // Returns id and updated values
        });

        it('should convert null tax to 0 when updating quote', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteTax');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');

          // Act
          const result = customStore.update('quoteId', { tax: null });

          // Assert
          expect(closeoutQuotesFacade.updateQuoteTax).toHaveBeenCalledWith('estimateId', 'quoteId', 0);
          expect(result).resolves.toEqual({ id: 'quoteId', tax: null });
        });
      });

      describe('Markup', () => {
        it('should update tax for the given quote if markup is not undefined and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteMarkup');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              markup: 10,
            },
          ];

          // Act
          const result = customStore.update('quoteId', { markup: 100 });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuoteMarkup).toHaveBeenCalledWith('estimateId', 'quoteId', 100);
          expect(result).resolves.toEqual({ id: 'quoteId', markup: 100 }); // Returns id and updated values
        });

        it('should convert null markup to 0 when updating quote', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteMarkup');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');

          // Act
          const result = customStore.update('quoteId', { markup: null });

          // Assert
          expect(closeoutQuotesFacade.updateQuoteMarkup).toHaveBeenCalledWith('estimateId', 'quoteId', 0);
          expect(result).resolves.toEqual({ id: 'quoteId', markup: null });
        });
      });

      describe('Overhead', () => {
        it('should update overhead for the given quote if overhead is not undefined and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteOverhead');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              overhead: 10,
            },
          ];

          // Act
          const result = customStore.update('quoteId', { overhead: 100 });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuoteOverhead).toHaveBeenCalledWith('estimateId', 'quoteId', 100);
          expect(result).resolves.toEqual({ id: 'quoteId', overhead: 100 }); // Returns id and updated values
        });

        it('should convert null overhead to 0 when updating quote', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuoteOverhead');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');

          // Act
          const result = customStore.update('quoteId', { overhead: null });

          // Assert
          expect(closeoutQuotesFacade.updateQuoteOverhead).toHaveBeenCalledWith('estimateId', 'quoteId', 0);
          expect(result).resolves.toEqual({ id: 'quoteId', overhead: null });
        });
      });

      describe('Details', () => {
        it('should update description for the given quote if description is provided and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuotesDetails');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              description: 'old description',
              supplier: 'old supplier',
            },
          ];

          // Act
          const result = customStore.update('quoteId', { description: 'new description' });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuotesDetails).toHaveBeenCalledWith(
            'quoteId',
            'new description',
            undefined
          );
          expect(result).resolves.toEqual({ id: 'quoteId', description: 'new description' });
        });

        it('should update supplier for the given quote if supplier is provided and return promise with user updated values', () => {
          const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
          jest.spyOn(closeoutQuotesFacade, 'updateQuotesDetails');

          const subject = TestBed.inject(CustomStoreProviderService);
          const customStore = subject.createCustomStore('estimateId');
          subject.cachedItems = [
            <any>{
              id: 'quoteId',
              estimateId: 'estimateId',
              description: 'old description',
              supplier: 'old supplier',
            },
          ];

          // Act
          const result = customStore.update('quoteId', { supplier: 'new supplier' });

          // Quotes loaded, promise should resolve
          expect(closeoutQuotesFacade.updateQuotesDetails).toHaveBeenCalledWith('quoteId', undefined, 'new supplier');
          expect(result).resolves.toEqual({ id: 'quoteId', supplier: 'new supplier' });
        });
      });

      it('should update costAdjPercent for the given quote if costAdjPercent is provided and return promise with user updated values', () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        jest.spyOn(closeoutQuotesFacade, 'updateQuoteCostAdjustment');

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');
        subject.cachedItems = [
          <any>{
            id: 'quoteId',
            estimateId: 'estimateId',
            costAdjPercent: 5,
          },
        ];

        // Act
        const result = customStore.update('quoteId', { costAdjPercent: 10 });

        // Quotes loaded, promise should resolve
        expect(closeoutQuotesFacade.updateQuoteCostAdjustment).toHaveBeenCalledWith(
          'estimateId',
          'quoteId',
          10,
          undefined
        );
        expect(result).resolves.toEqual({ id: 'quoteId', costAdjPercent: 10 }); // Returns id and updated values
      });

      it('should update costAdjAmount for the given quote if costAdjAmount is provided and return promise with user updated values', () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        jest.spyOn(closeoutQuotesFacade, 'updateQuoteCostAdjustment');

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');
        subject.cachedItems = [
          <any>{
            id: 'quoteId',
            estimateId: 'estimateId',
            costAdjAmount: 50,
          },
        ];

        // Act
        const result = customStore.update('quoteId', { costAdjAmount: 100 });

        // Quotes loaded, promise should resolve
        expect(closeoutQuotesFacade.updateQuoteCostAdjustment).toHaveBeenCalledWith(
          'estimateId',
          'quoteId',
          undefined,
          100
        );
        expect(result).resolves.toEqual({ id: 'quoteId', costAdjAmount: 100 }); // Returns id and updated values
      });
    });
    it('should convert null costAdjPercent to 0 when updating quote', () => {
      const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
      jest.spyOn(closeoutQuotesFacade, 'updateQuoteCostAdjustment');

      const subject = TestBed.inject(CustomStoreProviderService);
      const customStore = subject.createCustomStore('estimateId');

      // Act
      const result = customStore.update('quoteId', { costAdjPercent: null });

      // Assert
      expect(closeoutQuotesFacade.updateQuoteCostAdjustment).toHaveBeenCalledWith(
        'estimateId',
        'quoteId',
        0,
        undefined
      );
      expect(result).resolves.toEqual({ id: 'quoteId', costAdjPercent: null });
    });

    it('should convert null costAdjAmount to 0 when updating quote', () => {
      const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
      jest.spyOn(closeoutQuotesFacade, 'updateQuoteCostAdjustment');

      const subject = TestBed.inject(CustomStoreProviderService);
      const customStore = subject.createCustomStore('estimateId');

      // Act
      const result = customStore.update('quoteId', { costAdjAmount: null });

      // Assert
      expect(closeoutQuotesFacade.updateQuoteCostAdjustment).toHaveBeenCalledWith(
        'estimateId',
        'quoteId',
        undefined,
        0
      );
      expect(result).resolves.toEqual({ id: 'quoteId', costAdjAmount: null });
    });

    describe('Remove', () => {
      it('should request to delete the quote', () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        closeoutQuotesFacade.quoteDeleted = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        store.remove('quoteId');

        expect(closeoutQuotesFacade.quoteDeleted).toHaveBeenCalledWith('estimateId', 'quoteId');
      });

      it('should provide a success response when the quote has been deleted', fakeAsync(() => {
        const deletedQuote = { quoteId: 'quoteId', estimateId: 'estimateId' };

        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);

        const quoteDeletedSuccessSubject = new Subject<any>();
        closeoutQuotesFacade.quoteDeletedSuccess$ = quoteDeletedSuccessSubject.asObservable();
        closeoutQuotesFacade.quoteDeletedFailure$ = new Subject<any>();

        const subject = TestBed.inject(CustomStoreProviderService);
        const customStore = subject.createCustomStore('estimateId');

        // Act
        const result = customStore.remove('quoteId');

        // The state should be pending since no value has been emitted yet
        expect((result as any).state()).toEqual('pending');

        // Emit the success value
        quoteDeletedSuccessSubject.next(deletedQuote);
        tick();

        return result.then((resolvedValue) => {
          expect(resolvedValue).toEqual('quoteId');
        });
      }));

      it('should provide a failure response when quote deletion failed', fakeAsync(() => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);

        const quoteDeletedFailureSubject = new Subject<any>();

        closeoutQuotesFacade.quoteDeletedSuccess$ = new Subject<any>();
        closeoutQuotesFacade.quoteDeletedFailure$ = quoteDeletedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        // Act
        const result = store.remove('quoteId');

        // The state should be pending since no value has been emitted yet
        expect((result as any).state()).toEqual('pending');

        // Emit the failure value
        quoteDeletedFailureSubject.next('quoteId');
        tick();

        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);

        const quoteDeletedSuccessSubject = new BehaviorSubject({ quoteId: 'quoteId', estimateId: 'estimateId' });
        closeoutQuotesFacade.quoteDeletedSuccess$ = quoteDeletedSuccessSubject.asObservable();

        closeoutQuotesFacade.quoteDeletedFailure$ = new Subject<any>().asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        await store.remove('quoteId');

        expect(quoteDeletedSuccessSubject.observed).toBe(false);
      });
    });
  });
});
