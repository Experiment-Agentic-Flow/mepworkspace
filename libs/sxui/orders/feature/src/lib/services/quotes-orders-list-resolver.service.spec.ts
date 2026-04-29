import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { OrdersActions } from '@hcworkspace/sxui/orders/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Subject, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { QuotesOrdersListResolver } from './quotes-orders-list-resolver.service';
import { QuotesOrdersService } from './quotes-orders.service';

describe('QuotesOrdersListResolverService', () => {
  let actions$: Subject<any>;
  let service: QuotesOrdersService;
  let resolver: QuotesOrdersListResolver;
  let stateService: StateService;

  const stateServiceStub = {
    selectedProject$: EMPTY,
  };

  const quotesOrdersServiceStub = {
    loadQuotesAndOrders: () => {},
  };

  beforeEach(() => {
    actions$ = new Subject();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        QuotesOrdersListResolver,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QuotesOrdersService, useFactory: () => quotesOrdersServiceStub },
        provideMockActions(() => actions$),
      ],
    });

    service = TestBed.inject(QuotesOrdersService);
    resolver = TestBed.inject(QuotesOrdersListResolver);
    stateService = TestBed.inject(StateService);
  });

  it('should be created', () => {
    expect(resolver).toBeTruthy();
  });

  it('should provide true on loadQuotesOrders action', () => {
    const emits = [];
    const serviceSpy = spyOn(service, 'loadQuotesAndOrders');
    stateService.selectedProject$ = of({ id: 'projectId', name: 'projectName' } as Project);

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
