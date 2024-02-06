import { EMPTY, of } from "rxjs";
import { QuotesOrdersService } from "./quotes-orders.service";
import { TestBed, fakeAsync, tick } from "@angular/core/testing";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { OrderStatusEnum, OrderSummaryResponse, ProcurementPage } from "@hcworkspace/sxui/orders/model";

describe('QuoteOrdersService', () => {
  let service: QuotesOrdersService;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;

  const ordersFacadeStub = {
    orderSummaries$: EMPTY,
    loadOrderSummaries: () => {},
    refreshOrderSummaries: () => {}
  };

  beforeEach(() => {
    mockOrderSummary1 = {
      id: 'id-1',
      number: 'number-1',
      supplier: 'supplier-1',
      projectId: 'projectId-1',
      projectName: 'projectName-1',
      bomId: 'bomId-1',
      bomName: 'bomName-1',
      requiredByDate: new Date(),
      lastModifiedDate: new Date(),
      totalCost: 1,
      totalQuantity: 1,
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummary2 = {
      id: 'id-2',
      number: 'number-2',
      supplier: 'supplier-2',
      projectId: 'projectId-2',
      projectName: 'projectName-2',
      bomId: 'bomId-2',
      bomName: 'bomName-2',
      requiredByDate: new Date(),
      lastModifiedDate: new Date(),
      totalCost: 2,
      totalQuantity: 2,
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 1,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2
    } as ProcurementPage<OrderSummaryResponse>;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        QuotesOrdersService,
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub }
      ]
    });

    service = TestBed.inject(QuotesOrdersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get orders/quotes from server, only one page', fakeAsync(() =>{
    const ordersFacade = TestBed.inject(OrdersFacade);
    ordersFacade.orderSummaries$ = of(mockOrderSummaries);

    spyOn(ordersFacade, 'refreshOrderSummaries');
    spyOn(ordersFacade, 'loadOrderSummaries');

    let result = undefined;
    service.loadQuotesAndOrders().then((response) => result = response);

    tick(100);

    expect(ordersFacade.refreshOrderSummaries).toHaveBeenCalled();
    expect(ordersFacade.loadOrderSummaries).toHaveBeenCalled();
  }));

  it('should get orders/quotes from server, multiple pages', fakeAsync(() =>{
    const ordersFacade = TestBed.inject(OrdersFacade);
    mockOrderSummaries.totalPages = 2;
    ordersFacade.orderSummaries$ = of(mockOrderSummaries);

    spyOn(ordersFacade, 'refreshOrderSummaries');
    spyOn(ordersFacade, 'loadOrderSummaries');

    let result = undefined;
    service.loadQuotesAndOrders().then((response) => result = response);

    tick(100);

    expect(ordersFacade.refreshOrderSummaries).toHaveBeenCalled();
    expect(ordersFacade.loadOrderSummaries).toHaveBeenCalled();
  }));
});
