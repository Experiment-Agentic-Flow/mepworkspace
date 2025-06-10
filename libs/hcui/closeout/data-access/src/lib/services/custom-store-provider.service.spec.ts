import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Subject } from 'rxjs';
import { CustomStoreProviderService } from './custom-store-provider.service';
import { CloseoutFacade } from '../+state/closeout.facade';
import { CloseoutQuote } from '../models';

describe('CustomStoreProviderService', () => {
  beforeEach(() => {
    const closeoutFacade = MockService(CloseoutFacade, {
      quoteCreatedSuccess$: new Subject<any>(),
      quoteCreatedFailure$: new Subject<any>(),
      quoteLoadedSuccess$: new Subject<any>(),
      quoteLoadedFailure$: new Subject<any>(),
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        CustomStoreProviderService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Custom store', () => {
    describe('Insert', () => {
      it('should request the new quote be created', () => {
        const closeoutFacade = TestBed.inject(CloseoutFacade);
        closeoutFacade.quoteCreated = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        const newQuote = { description: 'item', source: 'source', sourceIdentifier: 'source-identifier' };
        store.insert({ ...newQuote });

        expect(closeoutFacade.quoteCreated).toHaveBeenCalledWith(newQuote);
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
          total: null
        };

        const closeoutFacade = TestBed.inject(CloseoutFacade);
        const quoteCreatedSubject = new BehaviorSubject(null);

        closeoutFacade.quoteCreatedSuccess$ = quoteCreatedSubject.asObservable();
        closeoutFacade.quoteCreatedFailure$ = new Subject();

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
          total: null
        };

        const closeoutFacade = TestBed.inject(CloseoutFacade);
        const quoteCreatedFailureSubject = new BehaviorSubject({ quote : null } as any);
        closeoutFacade.quoteCreatedFailure$ = quoteCreatedFailureSubject.asObservable();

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
        const closeoutFacade = TestBed.inject(CloseoutFacade);

        const quoteCreatedSuccessSubject = new BehaviorSubject({} as any);
        closeoutFacade.quoteCreatedSuccess$ = quoteCreatedSuccessSubject.asObservable();

        const quoteCreatedFailureSubject = new BehaviorSubject(null);
        closeoutFacade.quoteCreatedFailure$ = quoteCreatedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        await store.insert({});

        expect(quoteCreatedSuccessSubject.observed).toBe(false);
        expect(quoteCreatedFailureSubject.observed).toBe(false);
      });
    });

    describe('Load', () => {
      it('should request to load the quotes', () => {
        const closeoutFacade = TestBed.inject(CloseoutFacade);
        closeoutFacade.loadQuotes = jest.fn();

        const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
        const store = customStoreProviderService.createCustomStore('estimateId');
        store.load({});

        expect(closeoutFacade.loadQuotes).toHaveBeenCalledWith('estimateId');
      });

      it('should provide a success response when the quotes have been loaded', fakeAsync(() => {
        const loadedQuotes: CloseoutQuote[] = [{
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
          total: null
        }];
        const response = { data: loadedQuotes, totalCount: 1 };

        const closeoutFacade = TestBed.inject(CloseoutFacade);
        jest.spyOn(closeoutFacade, 'loadQuotes');
        const quotesLoadedSubject = new Subject<any>();

        closeoutFacade.quoteLoadedSuccess$ = quotesLoadedSubject.asObservable();
        closeoutFacade.quoteLoadedFailure$ = new Subject();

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
        const response = { data: loadedQuotes, totalCount: 0 };

        const closeoutFacade = TestBed.inject(CloseoutFacade);
        jest.spyOn(closeoutFacade, 'loadQuotes');
        const quotesLoadedSubject = new Subject<any>();

        closeoutFacade.quoteLoadedSuccess$ = quotesLoadedSubject.asObservable();
        closeoutFacade.quoteLoadedFailure$ = new Subject();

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
        const closeoutFacade = TestBed.inject(CloseoutFacade);
        const quotesLoadedFailureSubject = new BehaviorSubject({} as any);
        closeoutFacade.quoteLoadedFailure$ = quotesLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        // Act
        const result = store.load({});
        tick(100);

        // Failure for loading quotes, promise should resolve
        expect(result).rejects.toThrow();
      }));

      it('should unsubscribe all streams', async () => {
        const closeoutFacade = TestBed.inject(CloseoutFacade);

        const quotesLoadedSuccessSubject = new BehaviorSubject({} as any);
        closeoutFacade.quoteLoadedSuccess$ = quotesLoadedSuccessSubject.asObservable();

        const quotesLoadedFailureSubject = new BehaviorSubject(null);
        closeoutFacade.quoteLoadedFailure$ = quotesLoadedFailureSubject.asObservable();

        const subject = TestBed.inject(CustomStoreProviderService);
        const store = subject.createCustomStore('estimateId');

        await store.load({});

        expect(quotesLoadedSuccessSubject.observed).toBe(false);
        expect(quotesLoadedFailureSubject.observed).toBe(false);
      });
    });

    describe('Update', () => {
      //ADD tests for update when implemented
    });

    describe('Remove', () => {
      //ADD tests for remove when implemented
    });
  });
});
