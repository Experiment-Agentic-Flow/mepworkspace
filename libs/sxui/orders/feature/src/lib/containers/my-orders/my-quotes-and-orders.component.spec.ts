import { OrderStatusEnum, OrderSummaryResponse, ProcurementPage } from '@hcworkspace/sxui/orders/model';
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
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>;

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

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 2,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2
    } as ProcurementPage<OrderSummaryResponse>

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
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
      const ordersFcade = TestBed.inject(OrdersFacade);

      ordersFcade.orderSummaries$ = of(mockOrderSummaries);
      spyOn(ordersFcade, 'loadOrderSummaries');

      fixture = TestBed.createComponent(MyQuotesAndOrdersComponent);
      fixture.detectChanges();

      expect(ordersFcade.loadOrderSummaries).toHaveBeenCalled();
    });
  });
});
