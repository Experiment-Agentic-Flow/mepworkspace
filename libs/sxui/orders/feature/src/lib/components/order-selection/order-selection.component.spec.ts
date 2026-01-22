import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderResponse, OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from './order-selection.component';

describe('OrderSelectionComponent', () => {
  let component: OrderSelectionComponent;
  let fixture: ComponentFixture<OrderSelectionComponent>;

  beforeEach(
    waitForAsync(() => {
      const ordersFacadeStub = MockService(OrdersFacade, {
        orderIds$: of(['1', '2', '3']),
        order$: EMPTY,
      });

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
        declarations: [OrderSelectionComponent],
        providers: [
            { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        provideZoneChangeDetection()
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
    let orderSubject = new Subject<OrderResponse>();

    beforeEach(() => {
      ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = orderSubject.asObservable();

      fixture = TestBed.createComponent(OrderSelectionComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      spyOn(component.orderSelected, 'emit');
    });

    it('should disable previous order button selection if selected first order', () => {
      orderSubject.next(<OrderResponse>{ id: '1', status: { value: OrderStatusEnum.Draft } });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      expect(fixture.componentInstance.selectedIndex).toEqual(0);
      expect(previousOrderSelection.disabled).toBeTruthy();
    });

    it('should disable next order button selection if selected last order', () => {
      orderSubject.next(<OrderResponse>{ id: '3', status: { value: OrderStatusEnum.Draft } });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      expect(fixture.componentInstance.selectedIndex).toEqual(2);
      expect(nextOrderSelection.disabled).toBeTruthy();
    });

    it('should emit order selected event when previous order selection button is clicked', () => {
      orderSubject.next(<OrderResponse>{ id: '2', status: { value: OrderStatusEnum.Draft } });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      previousOrderSelection.click();

      expect(component.orderSelected.emit).toHaveBeenCalledWith('1');
    });

    it('should emit order selected event when next order selection button is clicked', () => {
      orderSubject.next(<OrderResponse>{ id: '1', status: { value: OrderStatusEnum.Draft } });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      nextOrderSelection.click();

      expect(component.orderSelected.emit).toHaveBeenCalledWith('2');
    });
  });
});
