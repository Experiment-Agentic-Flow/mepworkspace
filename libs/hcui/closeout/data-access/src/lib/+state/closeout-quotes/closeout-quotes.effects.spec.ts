import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { CloseoutQuote, CloseoutQuoteResponse, QuoteType } from '../../models';
import * as CloseoutQuotesActions from '../closeout-quotes/closeout-quotes.actions';
import { CLOSEOUT_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/closeout/tokens';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';
import { ngrxSignalr } from './closeout-quotes.effects';
import { CloseoutQuotesEffects } from './closeout-quotes.effects';
import { CloseoutQuotesService } from '../../services/closeout-quotes.service';

describe('CloseoutQuotesEffects', () => {
  let actions: Observable<any>;
  let closeoutQuotesService: CloseoutQuotesService;

  const closeoutHubStub = {
    hubName: 'QuotesHub',
    url: 'http://closeout.service/quotes',
  };

  beforeEach(() => {
    closeoutQuotesService = MockService(CloseoutQuotesService);
    spyOnAllFunctions(closeoutQuotesService);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutQuotesEffects,
        { provide: CloseoutQuotesService, useValue: closeoutQuotesService },
        provideMockActions(() => actions),
        provideMockStore({}),
        { provide: CLOSEOUT_HUB_HOST_URI_BASE, useFactory: () => closeoutHubStub },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('loadQuotes$', () => {
    it('should dispatch an action to loadQuotesSuccess when loading quotes is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const responseStub = cold('a', { a: [{ id: 'quoteId', description: 'quote', estimateId: 'estimateId' }] });
      jest.spyOn(serviceStub, 'getQuotes').mockReturnValue(responseStub);

      actions = hot('-a', {
        a: CloseoutQuotesActions.loadQuotes({
          estimateId: 'estimateId',
        }),
      }) as any;

      expect(subject.loadQuotes$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.loadQuotesSuccess({
            quotes: [
              {
                id: 'quoteId',
                description: 'quote',
                cost: undefined,
                costAdjAmount: undefined,
                costAdjPercent: undefined,
                estimateId: 'estimateId',
                markup: undefined,
                netCost: undefined,
                overhead: undefined,
                supplier: undefined,
                supplierId: undefined,
                tax: undefined,
                total: undefined,
              },
            ] as CloseoutQuote[],
          }),
        })
      );
    });

    it('should dispatch an action to loadQuotesFailure when there has been error loading quotes', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'getQuotes').mockReturnValue(quoteResponse);
      actions = hot('-a', {
        a: CloseoutQuotesActions.loadQuotes({
          estimateId: 'estimateId',
        }),
      }) as any;

      expect(subject.loadQuotes$).toBeObservable(
        hot('-a', { a: CloseoutQuotesActions.loadQuotesFailure(errorResponse) })
      );
    });
  });

  describe('quoteCreated$', () => {
    it('should dispatch an action to quoteCreatedSent when creating the quote is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quote: CloseoutQuote = {
        id: 'quoteId',
        estimateId: 'estimateId',
        description: 'quote',
        supplier: null,
        supplierId: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null,
      };

      const quoteResponse: CloseoutQuoteResponse = {
        id: 'quoteId',
        estimateId: 'estimateId',
        description: 'quote',
        supplier: null,
        supplierId: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null,
        quoteType: QuoteType.Standard,
      };

      jest.spyOn(serviceStub, 'createQuote').mockReturnValue(of(quoteResponse));

      actions = hot('-a', {
        a: CloseoutQuotesActions.quoteCreated({ quote }),
      }) as any;

      expect(subject.quoteCreated$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.quoteCreatedSent({ quote }),
        })
      );
    });

    it('should dispatch an action to quoteCreatedFailure when there has been error creating the quote', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quote: CloseoutQuote = {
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

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'createQuote').mockReturnValue(quoteResponse);
      actions = hot('-a', {
        a: CloseoutQuotesActions.quoteCreated({ quote }),
      }) as any;

      expect(subject.quoteCreated$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.quoteCreatedFailure({ quoteId: quote.id, error: errorResponse }),
        })
      );
    });
  });

  describe('createCloseoutQuotesHub$', () => {
    it('should call and return createSignalRHub with the correct parameters', () => {
      const subject = TestBed.inject(CloseoutQuotesEffects);

      actions = hot('-a', {
        a: CloseoutQuotesActions.createQuotesSignalR({ estimateId: 'estId' }),
      }) as any;

      expect(subject.createCloseoutQuotesHub$).toBeObservable(
        hot('-a', {
          a: {
            automaticReconnect: true,
            hubName: 'QuotesHub',
            type: '@ngrx/signalr/createHub',
            url: 'http://closeout.service/quotes?estimateId=estId',
          },
        })
      );
    });
  });

  describe('updateQuoteCost$', () => {
    it('should dispatch an action to updateQuoteCostSuccess when updating the quote cost is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const cost = 100;

      jest.spyOn(serviceStub, 'updateQuoteCost').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteCost({ quoteId, estimateId, cost }),
      }) as any;

      expect(subject.updateQuoteCost$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteCostSent({ quoteId, cost }),
        })
      );
    });

    it('should dispatch an action to updateQuoteCostFailure when there has been error updating the quote cost', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const cost = 100;

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'updateQuoteCost').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteCost({ quoteId, estimateId, cost }),
      }) as any;

      expect(subject.updateQuoteCost$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteCostFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('disconnectQuotesSignalR$', () => {
    it('disconnectQuotesSignalR should dispatch a stopSignalRHub action', () => {
      const subject = TestBed.inject(CloseoutQuotesEffects);

      actions = hot('-a', {
        a: CloseoutQuotesActions.disconnectQuotesSignalR({ estimateId: 'estId' }),
      }) as any;

      expect(subject.disconnectQuotesSignalR$).toBeObservable(
        hot('-a', {
          a: {
            hubName: 'QuotesHub',
            type: '@ngrx/signalr/stopHub',
            url: 'http://closeout.service/quotes?estimateId=estId',
          },
        })
      );
    });
  });

  describe('updateQuoteTax$', () => {
    it('should dispatch an action to updateQuoteTaxSent when updating the quote tax is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const tax = 100;

      jest.spyOn(serviceStub, 'updateQuoteTax').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteTax({ estimateId, quoteId, tax }),
      }) as any;

      expect(subject.updateQuoteTax$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteTaxSent({ quoteId, tax }),
        })
      );
    });

    it('should dispatch an action to updateQuoteTaxFailure when there has been error updating the quote tax', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const tax = 100;

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'updateQuoteTax').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteTax({ quoteId, estimateId, tax }),
      }) as any;

      expect(subject.updateQuoteTax$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteTaxFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('updateQuoteMarkup$', () => {
    it('should dispatch an action to updateQuoteMarkupSent when updating the quote markup is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const markup = 100;

      jest.spyOn(serviceStub, 'updateQuoteMarkup').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteMarkup({ estimateId, quoteId, markup }),
      }) as any;

      expect(subject.updateQuoteMarkup$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteMarkupSent({ quoteId, markup }),
        })
      );
    });

    it('should dispatch an action to updateQuoteMarkupFailure when there has been error updating the quote markup', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const markup = 100;

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'updateQuoteMarkup').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteMarkup({ quoteId, estimateId, markup }),
      }) as any;

      expect(subject.updateQuoteMarkup$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteMarkupFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('updateQuotesDetails$', () => {
    it('should dispatch updateQuotesDetailsSuccess when updating quote details is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const description = 'Updated description';
      const supplier = 'Updated supplier';

      const quoteResponse = {
        id: quoteId,
        description,
        supplier,
      } as any;

      jest.spyOn(serviceStub, 'updateQuoteDetails').mockReturnValue(of(quoteResponse));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuotesDetails({ quoteId, description, supplier }),
      }) as any;

      expect(subject.updateQuotesDetails$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuotesDetailsSuccess({ quoteId, description, supplier }),
        })
      );
    });

    it('should dispatch updateQuotesDetailsFailure when there is an error updating quote details', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const description = 'Updated description';
      const supplier = 'Updated supplier';
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      jest.spyOn(serviceStub, 'updateQuoteDetails').mockReturnValue(throwError(() => errorResponse));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuotesDetails({ quoteId, description, supplier }),
      }) as any;

      expect(subject.updateQuotesDetails$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuotesDetailsFailure({ quoteId: quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('quoteDeleted$', () => {
    it('should dispatch an action to quoteDeletedSent when deleting the quote is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';

      jest.spyOn(serviceStub, 'deleteQuote').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.quoteDeleted({ estimateId, quoteId }),
      }) as any;

      expect(subject.quoteDeleted$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.quoteDeletedSent({ quoteId }),
        })
      );
    });

    it('should dispatch an action to quoteDeletedFailure when there has been an error deleting the quote', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';

      jest.spyOn(serviceStub, 'deleteQuote').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.quoteDeleted({ estimateId, quoteId }),
      }) as any;

      expect(subject.quoteDeleted$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.quoteDeletedFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('updateQuoteOverhead$', () => {
    it('should dispatch an action to updateQuoteOverheadSent when updating the quote overhead is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const overhead = 100;

      jest.spyOn(serviceStub, 'updateQuoteOverhead').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteOverhead({ estimateId, quoteId, overhead }),
      }) as any;

      expect(subject.updateQuoteOverhead$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteOverheadSent({ quoteId, overhead }),
        })
      );
    });

    it('should dispatch an action to updateQuoteOverheadFailure when there has been error updating the quote overhead', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const estimateId = 'estimateId';
      const overhead = 100;

      const quoteResponse = cold('#', {}, errorResponse);
      jest.spyOn(serviceStub, 'updateQuoteOverhead').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteOverhead({ quoteId, estimateId, overhead }),
      }) as any;

      expect(subject.updateQuoteOverhead$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteOverheadFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('updateQuoteCostAdjustment$', () => {
    it('should dispatch an action to updateQuoteCostAdjustmentSent when updating the quote cost adjustment percent is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const costAdjPercent = 10;

      jest.spyOn(serviceStub, 'updateQuoteCostAdjustment').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteCostAdjustment({
          estimateId: 'estimateId',
          quoteId: quoteId,
          costAdjPercent: costAdjPercent,
        }),
      }) as any;

      expect(subject.updateQuoteCostAdjustment$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteCostAdjustmentSent({ quoteId: quoteId, costAdjPercent: costAdjPercent }),
        })
      );
    });

    it('should dispatch an action to updateQuoteCostAdjustmentSent when updating the quote cost adjustment amount is successful', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);

      const quoteId = 'quoteId';
      const costAdjAmount = 100;

      jest.spyOn(serviceStub, 'updateQuoteCostAdjustment').mockReturnValue(of(<any>{}));

      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteCostAdjustment({
          estimateId: 'estimateId',
          quoteId: quoteId,
          costAdjAmount: costAdjAmount,
        }),
      }) as any;

      expect(subject.updateQuoteCostAdjustment$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteCostAdjustmentSent({ quoteId: quoteId, costAdjAmount: costAdjAmount }),
        })
      );
    });

    it('should dispatch an action to updateQuoteCostAdjustmentFailure when there has been error updating the quote cost adjustment', () => {
      const serviceStub = TestBed.inject(CloseoutQuotesService);
      const subject = TestBed.inject(CloseoutQuotesEffects);
      const errorResponse = new HttpErrorResponse({
        error: '404 error',
        status: 404,
        statusText: 'Not Found',
      });

      const quoteId = 'quoteId';
      const costAdjPercent = 10;

      jest.spyOn(serviceStub, 'updateQuoteCostAdjustment').mockReturnValue(throwError(() => errorResponse));
      actions = hot('-a', {
        a: CloseoutQuotesActions.updateQuoteCostAdjustment({
          estimateId: 'estimateId',
          quoteId: quoteId,
          costAdjPercent: costAdjPercent,
        }),
      }) as any;

      expect(subject.updateQuoteCostAdjustment$).toBeObservable(
        hot('-a', {
          a: CloseoutQuotesActions.updateQuoteCostAdjustmentFailure({ quoteId, error: errorResponse }),
        })
      );
    });
  });

  describe('listenToQuoteUpdates$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'QuotesHub', url: 'http://closeout.service/quotes' }),
      });
      let result = [];
      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it('should start hub and handle "QuoteCostUpdated" event', () => {
      const updateResult: {
        quoteId: string;
        cost: number;
        costAdjPercent: number;
        costAdjAmount: number;
        netCost: number;
        quoteTotal: number;
      } = {
        quoteId: 'quoteId',
        cost: 100,
        costAdjPercent: 10,
        costAdjAmount: 10,
        netCost: 110,
        quoteTotal: 110,
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteCostUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.updateQuoteCostSuccess({
          quoteId: updateResult.quoteId,
          cost: updateResult.cost,
          costAdjPercent: updateResult.costAdjPercent,
          costAdjAmount: updateResult.costAdjAmount,
          netCost: updateResult.netCost,
          quoteTotal: updateResult.quoteTotal,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteTaxUpdated" event', () => {
      const updateResult: { quoteId: string; tax: number; netCost: number; quoteTotal: number } = {
        quoteId: 'quoteId',
        tax: 100,
        netCost: 100,
        quoteTotal: 100,
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteTaxUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.updateQuoteTaxSuccess({
          quoteId: updateResult.quoteId,
          tax: updateResult.tax,
          netCost: updateResult.netCost,
          quoteTotal: updateResult.quoteTotal,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteMarkupUpdated" event', () => {
      const updateResult: { quoteId: string; markup: number; netCost: number; quoteTotal: number } = {
        quoteId: 'quoteId',
        markup: 100,
        netCost: 100,
        quoteTotal: 100,
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteMarkupUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.updateQuoteMarkupSuccess({
          quoteId: updateResult.quoteId,
          markup: updateResult.markup,
          netCost: updateResult.netCost,
          quoteTotal: updateResult.quoteTotal,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteOverheadUpdated" event', () => {
      const updateResult: { quoteId: string; overhead: number; netCost: number; quoteTotal: number } = {
        quoteId: 'quoteId',
        overhead: 100,
        netCost: 100,
        quoteTotal: 100,
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteOverheadUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.updateQuoteOverheadSuccess({
          quoteId: updateResult.quoteId,
          overhead: updateResult.overhead,
          netCost: updateResult.netCost,
          quoteTotal: updateResult.quoteTotal,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteCostAdjustmentUpdated" event', () => {
      const updateResult: {
        quoteId: string;
        costAdjPercent: number;
        costAdjAmount: number;
        netCost: number;
        quoteTotal: number;
      } = {
        quoteId: 'quoteId',
        costAdjPercent: 10,
        costAdjAmount: 50,
        netCost: 100,
        quoteTotal: 100,
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteCostAdjustmentUpdated') {
          return of(updateResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.updateQuoteCostAdjustmentSuccess({
          quoteId: updateResult.quoteId,
          costAdjPercent: updateResult.costAdjPercent,
          costAdjAmount: updateResult.costAdjAmount,
          netCost: updateResult.netCost,
          quoteTotal: updateResult.quoteTotal,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteDeleted" event', () => {
      const deleteResult: { quoteId: string } = {
        quoteId: 'quoteId',
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteDeleted') {
          return of(deleteResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.quoteDeletedSuccess({
          quoteId: deleteResult.quoteId,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    it('should start hub and handle "QuoteCreated" event', () => {
      const createResult: { quote: CloseoutQuote } = {
        quote: {
          id: 'quoteId',
          estimateId: 'estimateId',
          description: 'quote',
          supplier: null,
          supplierId: null,
          cost: null,
          costAdjPercent: null,
          costAdjAmount: null,
          netCost: null,
          tax: null,
          overhead: null,
          markup: null,
          total: null,
        },
      };

      const hub: any = {
        on: jest.fn(),
      };
      hub.on.mockImplementation((eventName) => {
        if (eventName === 'QuoteCreated') {
          return of(createResult);
        } else {
          return EMPTY;
        }
      });

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      }) as any);

      const emits = [];

      actions = of(signalrHubUnstarted);

      const subject = TestBed.inject(CloseoutQuotesEffects);

      subject.listenToQuoteUpdates$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(
        CloseoutQuotesActions.quoteCreatedSuccess({
          quote: createResult.quote,
        })
      );
      expect(emits[1]).toEqual(expect.objectContaining({ type: 'fake-startSignalRHub' }));
    });

    const errorEvents = [
      {
        event: 'QuoteCostUpdateError',
        actionCreator: CloseoutQuotesActions.updateQuoteCostFailure,
      },
      {
        event: 'QuoteCostAdjustmentUpdateError',
        actionCreator: CloseoutQuotesActions.updateQuoteCostAdjustmentFailure,
      },
      {
        event: 'QuoteTaxUpdateError',
        actionCreator: CloseoutQuotesActions.updateQuoteTaxFailure,
      },
      {
        event: 'QuoteOverheadUpdateError',
        actionCreator: CloseoutQuotesActions.updateQuoteOverheadFailure,
      },
      {
        event: 'QuoteMarkupUpdateError',
        actionCreator: CloseoutQuotesActions.updateQuoteMarkupFailure,
      },
      {
        event: 'QuoteDeleteError',
        actionCreator: CloseoutQuotesActions.quoteDeletedFailure,
      },
      {
        event: 'QuoteCreateError',
        actionCreator: CloseoutQuotesActions.quoteCreatedFailure,
      },
    ];

    it.each(errorEvents)(
      'should start hub, handle "$event.event" event and dispatch correct failure action',
      ({ event, actionCreator }) => {
        const errorInformation = {
          quoteId: 'quoteId',
          error: `Failed to process ${event}`,
        };

        const hub: any = {
          on: jest.fn(),
        };
        hub.on.mockImplementation((eventName) => {
          if (eventName === event) {
            return of(errorInformation);
          } else {
            return EMPTY;
          }
        });

        jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
          const result = callback({ hub });
          return () => result;
        }) as any);

        jest.spyOn(ngrxSignalr, 'startSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
          return {
            type: 'fake-startSignalRHub',
            hub: _hub,
          };
        }) as any);

        actions = hot('a|', {
          a: signalrHubUnstarted,
        });

        const subject = TestBed.inject(CloseoutQuotesEffects);

        const expectedAction = actionCreator({ quoteId: errorInformation.quoteId, error: errorInformation.error });

        expect(subject.listenToQuoteUpdates$).toBeObservable(
          hot('(ab|)', {
            a: expectedAction,
            b: { type: 'fake-startSignalRHub', hub },
          })
        );
      }
    );
  });
});
