import { OrderStatusEnum, OrderSummaryResponse, Paginated } from '@hcworkspace/sxui/orders/model';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { MyQuotesAndOrdersComponent } from './my-quotes-and-orders.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';

describe('MyQuotesAndOrdersComponent', () => {
  let component: MyQuotesAndOrdersComponent;
  let fixture: ComponentFixture<MyQuotesAndOrdersComponent>;

  beforeEach(waitForAsync(() => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orderSummaries$: EMPTY,
      orderLines$: EMPTY,
      isLoadOrder$: EMPTY,
      orderIds$: EMPTY,
      ordersBreadcrumbs$: EMPTY,
      orderSelected: () => {},
      deleteOrder: () => {},
      isDeleteOrderSuccess$: EMPTY,
      isDeleteOrderFailure$: EMPTY,
    });

    const orderServiceStub = MockService(OrderService, {
      getOrderSummaries: () => EMPTY
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [MyQuotesAndOrdersComponent, MockComponent(OrderListGridComponent)],
      providers: [
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrderService, useFactory: () => orderServiceStub }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('GetOrders', () => {
    it('should get orders from server', () => {
      const mockOrderSummary1 = {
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

      const mockOrderSummary2 = {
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

      const mockOrderSummaries1 = {
        items: [mockOrderSummary1, mockOrderSummary2],
        itemCount: 2,
        totalPages: 2,
        totalItems: 2,
        pageNumber: 1,
        pageSize: 2
      } as Paginated<OrderSummaryResponse>

      const mockOrderSummaries2 = {
        items: [mockOrderSummary1],
        itemCount: 1,
        totalPages: 2,
        totalItems: 1,
        pageNumber: 2,
        pageSize: 2
      } as Paginated<OrderSummaryResponse>

      const mockOrderSummaries3 = {
        items: [mockOrderSummary1, mockOrderSummary2, mockOrderSummary1],
      } as Paginated<OrderSummaryResponse>

      const ordersFcade = TestBed.inject(OrdersFacade);
      const orderService = TestBed.inject(OrderService);

      spyOn(orderService, 'getOrderSummaries').and.returnValue(of(mockOrderSummaries2));
      ordersFcade.orderSummaries$ = of(mockOrderSummaries1);

      fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.orderSummaries$.subscribe((orderSummaries) => {
        expect(orderSummaries).toEqual(mockOrderSummaries3.items);
      });
    });
  });
});
