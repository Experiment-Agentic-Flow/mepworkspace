import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { MyQuotesOrdersResolver } from './my-quotes-orders-resolver.service';
import { QuotesOrdersService } from './quotes-orders.service';
import { provideMockActions } from '@ngrx/effects/testing';
import { OrdersActions } from '@hcworkspace/sxui/orders/data-access';

describe('MyQuotesOrdersResolverService', () => {
  let actions$: Subject<any>;
  let service: QuotesOrdersService;
  let resolver: MyQuotesOrdersResolver;

  const quoteOrdersServiceStub = {
    loadQuotesAndOrders: () => {},
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MyQuotesOrdersResolver,
        { provide: QuotesOrdersService, useFactory: () => quoteOrdersServiceStub },
        provideMockActions(() => actions$),
      ],
    });

    service = TestBed.inject(QuotesOrdersService);
    resolver = TestBed.inject(MyQuotesOrdersResolver);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should provide true on loadQuotesOrders action', () => {
    const emits = [];
    const serviceSpy = spyOn(service, 'loadQuotesAndOrders');

    resolver.resolve().subscribe((result) => emits.push(result));
    actions$.next(OrdersActions.loadOrderSummariesSuccess({ orderSummaries: undefined }));

    expect(emits[0]).toEqual(true);
    expect(serviceSpy).toHaveBeenCalled();
  });

  it('should provide false on loadQuotesOrders action', () => {
    const emits = [];

    resolver.resolve().subscribe((result) => emits.push(result));
    actions$.next(OrdersActions.loadOrderSummariesFailure());

    expect(emits[0]).toEqual(false);
  });
});
