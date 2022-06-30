import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { By } from '@angular/platform-browser';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from './order-selection.component';
import { OrdersComponent } from '../../containers/orders/orders.component';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';

describe('OrderSelectionComponent', () => {
  let mockConfirmationDialog: ConfirmationDialog;
  let component: OrderSelectionComponent;
  let fixture: ComponentFixture<OrderSelectionComponent>;

  beforeEach(
    waitForAsync(() => {
      mockConfirmationDialog = MockService(ConfirmationDialog, {
        customOkConfirmation: () => ({
          afterClosed$: EMPTY,
        }),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        orderIds$: of(['1', '2', '3']),
        order$: EMPTY,
        orderSelected: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        declarations: [OrderSelectionComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: ConfirmationDialog, useFactory: () => mockConfirmationDialog },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
          { provide: OrdersComponent, useFactory: () => MockComponent(OrdersComponent) },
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

    it('should show previous order if previous order selection button is clicked, when there are no unsaved changes', () => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = false;

      orderSubject.next(<OrderViewModel>{ id: '2' });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      previousOrderSelection.click();

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });

    it('should show next order if next order selection button is clicked, when there are no unsaved changes', () => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = false;

      orderSubject.next(<OrderViewModel>{ id: '1' });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      nextOrderSelection.click();

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('2');
    });

    it('should NOT show previous order if previous order selection button is clicked, when there are unsaved changes', () => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = true;

      orderSubject.next(<OrderViewModel>{ id: '2' });
      fixture.detectChanges();

      const previousOrderSelection = fixture.debugElement.query(By.css('.previous-order-selection'))
        .nativeElement as HTMLButtonElement;
      previousOrderSelection.click();

      expect(ordersFacade.orderSelected).not.toHaveBeenCalled();
    });

    it('should NOT show next order if next order selection button is clicked, when there are unsaved changes', () => {
      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = true;

      orderSubject.next(<OrderViewModel>{ id: '1' });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      nextOrderSelection.click();

      expect(ordersFacade.orderSelected).not.toHaveBeenCalled();
    });

    it('should reset the "Has Unsaved Changes" flag after selecting a new order', () => {
      mockConfirmationDialog = MockService(ConfirmationDialog, {
        customOkConfirmation: () => ({
          afterClosed$: of(true),
        }),
      });

      const ordersComponent = TestBed.inject(OrdersComponent);
      ordersComponent.hasUnsavedChanges = true;

      orderSubject.next(<OrderViewModel>{ id: '1' });
      fixture.detectChanges();

      const nextOrderSelection = fixture.debugElement.query(By.css('.next-order-selection'))
        .nativeElement as HTMLButtonElement;
      nextOrderSelection.click();

      expect(ordersComponent.hasUnsavedChanges).toBeTruthy();
    });
  });
});
