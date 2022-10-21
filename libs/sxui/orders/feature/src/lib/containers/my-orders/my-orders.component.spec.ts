import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { MyOrdersComponent } from './my-orders.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';

describe('MyOrdersComponent', () => {
  let component: MyOrdersComponent;
  let fixture: ComponentFixture<MyOrdersComponent>;

  beforeEach(waitForAsync(() => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orders$: EMPTY,
      orderLines$: EMPTY,
      isLoadOrder$: EMPTY,
      orderIds$: EMPTY,
      ordersBreadcrumbs$: EMPTY,
      orderSelected: () => {},
      deleteOrder: () => {},
      isDeleteOrderSuccess$: EMPTY,
      isDeleteOrderFailure$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [MyOrdersComponent, MockComponent(OrderListGridComponent)],
      providers: [{ provide: OrdersFacade, useFactory: () => ordersFacadeStub }],
    }).compileComponents();

    fixture = TestBed.createComponent(MyOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('GetOrders', () => {
    it('should get orders from server', () => {
      const orderViews: OrderViewModel[] = [
        {
          accountNo: 'account-no-1',
          billingAddress: 'billing-address-1',
          bomName: 'bom-name-1',
          contactEmails: ['contact-email-1'],
          hasSynced: true,
          id: 'id-1',
          internalNotes: 'internal-notes-1',
          isDigital: false,
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          projectId: 'project-id-1',
          purchaseOrderNo: 'purchase-order-no-1',
          requiredByDate: new Date(),
          syncDateTime: new Date(),
          shippingAddress: 'shipping-address-1',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-1',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
          erpJobCode: 'erpJobCode-test',
          glCode: 'glCode-test',
          vendorCode: 'vendorCode-test'
        },
        {
          accountNo: 'account-no-2',
          billingAddress: 'billing-address-2',
          bomName: 'bom-name-2',
          contactEmails: ['contact-email-2'],
          hasSynced: true,
          id: 'id-2',
          internalNotes: 'internal-notes-2',
          isDigital: false,
          isEmailToSupplier: false,
          projectName: 'project-name-2',
          projectId: 'project-id-1',
          purchaseOrderNo: 'purchase-order-no-2',
          requiredByDate: new Date(),
          syncDateTime: new Date(),
          shippingAddress: 'shipping-address-2',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-2',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
          erpJobCode: 'erpJobCode-test',
          glCode: 'glCode-test',
          vendorCode: 'vendorCode-test'
        }
      ];

      const ordersFcade = TestBed.inject(OrdersFacade);
      ordersFcade.orders$ = of(orderViews);

      fixture = TestBed.createComponent(MyOrdersComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.orders).toEqual(orderViews);
    });
  });
});
