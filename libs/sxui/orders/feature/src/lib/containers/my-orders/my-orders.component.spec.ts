import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';

import { MyOrdersComponent } from './my-orders.component';

describe('MyOrdersComponent', () => {
  let component: MyOrdersComponent;
  let fixture: ComponentFixture<MyOrdersComponent>;

  beforeEach(
    waitForAsync(() => {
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
        declarations: [ MyOrdersComponent ],
        providers: [
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub }
        ]
      }).compileComponents();

      fixture = TestBed.createComponent(MyOrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
