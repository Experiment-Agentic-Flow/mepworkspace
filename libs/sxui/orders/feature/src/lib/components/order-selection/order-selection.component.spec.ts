import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from './order-selection.component';
import { By } from '@angular/platform-browser';

describe('OrderSelectionComponent', () => {
  let component: OrderSelectionComponent;
  let fixture: ComponentFixture<OrderSelectionComponent>;

  beforeEach(
    waitForAsync(() => {
      const ordersFacadeStub = MockService(OrdersFacade, {
        orderIds$: of(['1', '2', '3']),
        order$: EMPTY,
        orderSelected: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [OrderSelectionComponent],
        providers: [
          {
            provide: OrdersFacade,
            useFactory: () => ordersFacadeStub,
          },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(OrderSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Orders Navigation', () => {
    let ordersFacade: OrdersFacade;
    let orderSubject = new Subject<OrderViewModel>();

    beforeEach(() => {
      ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();
      spyOn(ordersFacade, 'orderSelected');

      fixture = TestBed.createComponent(OrderSelectionComponent);
      fixture.detectChanges();
    });

    it('should disable previous order button selection if selected first order', () => {
      orderSubject.next(<OrderViewModel>{ id: '1' });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      expect(fixture.componentInstance.selectedOrderIndex).toEqual(0);
      expect(previousOrderSelection.disabled).toBeTruthy();
    });

    it('should disable next order button selection if selected last order', () => {
      orderSubject.next(<OrderViewModel>{ id: '3' });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      expect(fixture.componentInstance.selectedOrderIndex).toEqual(2);
      expect(nextOrderSelection.disabled).toBeTruthy();
    });

    it('should show order details and order items if previous order selection button is clicked', () => {
      orderSubject.next(<OrderViewModel>{ id: '2' });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      previousOrderSelection.click();

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });

    it('should show order details and order items if next order selection button is clicked', () => {
      orderSubject.next(<OrderViewModel>{ id: '1' });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      nextOrderSelection.click();

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('2');
    });
  });
});
