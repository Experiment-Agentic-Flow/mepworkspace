import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { OrdersComponent } from './orders.component';
import {
  defaultCustomButtonToolbarItem,
  MepToolbarComponent,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderLineViewModel, OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from '../../components/order-selection/order-selection.component';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { featureScopeName } from '../../transloco.scope';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { map } from 'rxjs/operators';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;
  let confirmationDialogStub;

  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = MockService(SxuiProjectsFacade, {
        selectedProject$: of(<any>{}),
        selectedBom$: of(<any>{}),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        order$: EMPTY,
        orderLines$: EMPTY,
        isLoadOrder$: EMPTY,
        orderIds$: EMPTY,
        ordersBreadcrumbs$: EMPTY,
        orderSelected: () => {},
        deleteOrder: () => {},
        saveOrder: () => {},
        isDeleteOrderSuccess$: EMPTY,
        isDeleteOrderFailure$: EMPTY,
        isSaveOrderSuccess$: EMPTY,
        isSaveOrderFailure$: EMPTY,
      });

      const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
        isTranslationLoaded$: of(true),
      });

      confirmationDialogStub = MockService(MepConfirmationDialogService, {
        customOkConfirmation: () => ({
          afterClosed$: EMPTY,
        }),
      });

      const toastServiceStub = MockService(MepToastService, {
        success: () => {},
        error: () => {},
      });

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
        declarations: [
          OrdersComponent,
          MockComponent(OrderDetailsComponent),
          MockComponent(OrderItemsComponent),
          MockComponent(MepBreadcrumbComponent),
          MockComponent(MepToolbarComponent),
          MockDirective(SpinnerDirective),
          MockComponent(OrderSelectionComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
          { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
          { provide: MepToastService, useFactory: () => toastServiceStub },
          { provide: MepConfirmationDialogService, useFactory: () => confirmationDialogStub },
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    })
  );

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Toolbar', () => {
    let ordersToolbarItems: MEPToolbarItem[];
    let orderIdsSubject: Subject<string[]>;
    let orderSubject: Subject<OrderViewModel>;
    let orderLinesSubject: Subject<OrderLineViewModel[]>;
    let router: Router;
    beforeEach(() => {
      orderIdsSubject = new Subject();
      orderSubject = new Subject();
      orderLinesSubject = new Subject();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderIds$ = orderIdsSubject.asObservable();
      ordersFacade.order$ = orderSubject.asObservable();
      ordersFacade.orderLines$ = orderLinesSubject.asObservable();
      ordersFacade.ordersBreadcrumbs$ = of([
        {
          name: 'orders',
          path: '/orders',
        },
      ]);
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'orders.returnToBOM') {
          return 'returnToBOM';
        }
        if (key === 'orders.save') {
          return 'save';
        }
        if (key === 'orders.deleteOrderTooltip') {
          return 'Delete Order';
        }
        if (key === 'orders.deleteOrderSuccess') {
          return 'Delete Order Success';
        }
        if (key === 'orders.deleteOrderFailure') {
          return 'Delete Order Failure';
        }
        if (key === 'orders.saveOrderSuccess') {
          return 'Save Order Success';
        }
        if (key === 'orders.saveOrderFailure') {
          return 'Save Order Failure';
        }
        if (key === 'orders.sendOrder.buttonLabel') {
          return 'Send Order';
        }
        if (key === 'orders.ordering') {
          return 'ordering';
        }

        return <any>'';
      });
      router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      const mepToolbarComponent = fixture.debugElement
        .query(By.directive(MepToolbarComponent))
        .injector.get(MepToolbarComponent);
      ordersToolbarItems = mepToolbarComponent.toolbarItems;
    });

    describe('Return to BOM', () => {
      it('should be first item in the toolbar', () => {
        const returnToBOM = ordersToolbarItems[0];

        expect(returnToBOM.location).toEqual('before');
      });

      it('should navigate to BOM when clicked', () => {
        component.performReturnToBom();

        expect(router.navigate).toHaveBeenCalledWith(['/orders']);
      });
    });

    describe('Order Selection', () => {
      let orderSelectionToolbarItem: MEPToolbarItem;

      beforeEach(() => {
        orderSelectionToolbarItem = ordersToolbarItems[1];
      });

      it('should assign id for order selection', () => {
        expect(orderSelectionToolbarItem.id).toEqual('order-selection');
      });

      it('should place order selection center of the toolbar', () => {
        expect(orderSelectionToolbarItem.location).toEqual('center');
      });

      it('should assign order selection component as html template ref', () => {
        expect(orderSelectionToolbarItem.htmlTemplateRef).toEqual(fixture.componentInstance.orderSelectionComponent);
      });

      it('should hide order selection toolbar item there is less than equal one order', () => {
        let emit: boolean;
        orderSelectionToolbarItem.hideItem$.subscribe((result) => (emit = result));

        orderIdsSubject.next(['1']);

        expect(emit).toBeTruthy();
      });
    });

    describe('Delete Order', () => {
      let deleteOrderToolbarItem: MEPToolbarItem;

      beforeEach(() => {
        deleteOrderToolbarItem = ordersToolbarItems[2];
      });

      it('should provide id to identify delete order toolbar item', () => {
        expect(deleteOrderToolbarItem.id).toEqual('delete-order');
      });

      it('should show tooltip when hover on the delete order toolbar item', () => {
        expect(deleteOrderToolbarItem.tooltipText).toEqual('Delete Order');
      });

      describe('Delete Order Click', () => {
        let deleteOrderConfirmationSubject: Subject<boolean>;
        let confirmationDialog: MepConfirmationDialogService;
        let ordersFacade: OrdersFacade;
        beforeEach(() => {
          deleteOrderConfirmationSubject = new Subject();
          confirmationDialog = TestBed.inject(MepConfirmationDialogService);
          spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({
            afterClosed$: deleteOrderConfirmationSubject.asObservable(),
          });
          ordersFacade = TestBed.inject(OrdersFacade);
          spyOn(ordersFacade, 'deleteOrder');
          deleteOrderToolbarItem.itemClicked({});
        });

        it('should show the delete confirmation dialog', () => {
          expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
            'orders.deleteOrderConfirmation.title',
            'orders.deleteOrderConfirmation.message',
            'orders.deleteOrderConfirmation.continue',
            'orders.deleteOrderConfirmation.cancel'
          );
        });

        describe('Delete Order Confirmed', () => {
          let isDeleteOrderSuccessSubject;
          let isDeleteOrderFailureSubject;
          let toastService: MepToastService;

          beforeEach(() => {
            isDeleteOrderSuccessSubject = new Subject();
            ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccessSubject.asObservable();
            isDeleteOrderFailureSubject = new Subject();
            ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailureSubject.asObservable();
            orderIdsSubject.next(['1', '2']);
            orderSubject.next(<OrderViewModel>{ id: '1' });
            toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'success');
            spyOn(toastService, 'error');

            deleteOrderConfirmationSubject.next(true);
            fixture.detectChanges();
          });

          it('should show spinner when delete order in progress', () => {
            const busySpinner = fixture.debugElement
              .query(By.directive(SpinnerDirective))
              .injector.get(SpinnerDirective);
            expect(busySpinner.mepSpinner).toBeTruthy();
          });

          it('should delete the order when delete order is confirmed', () => {
            expect(ordersFacade.deleteOrder).toHaveBeenCalledWith('1');
          });

          describe('Delete Order Success', () => {
            beforeEach(() => {
              isDeleteOrderSuccessSubject.next();
              fixture.detectChanges();
            });

            it('should stop the busy spinner when order is successfully deleted', () => {
              const busySpinner = fixture.debugElement
                .query(By.directive(SpinnerDirective))
                .injector.get(SpinnerDirective);
              expect(busySpinner.mepSpinner).toBeFalsy();
            });

            it('should show toast message when order is successfully deleted', () => {
              expect(toastService.success).toHaveBeenCalledWith('Delete Order Success');
            });
          });

          describe('Delete Order Failure', () => {
            beforeEach(() => {
              isDeleteOrderFailureSubject.next();
              fixture.detectChanges();
            });

            it('should stop the busy spinner when order deletion failed', () => {
              const busySpinner = fixture.debugElement
                .query(By.directive(SpinnerDirective))
                .injector.get(SpinnerDirective);
              expect(busySpinner.mepSpinner).toBeFalsy();
            });

            it('should show toast message when order deletion failed', () => {
              expect(toastService.error).toHaveBeenCalledWith('Delete Order Failure');
            });
          });
        });

        describe('Select Next Order/Return to previous page After Delete Success', () => {
          [
            { orderId: '1', nextSelectionOrderId: '2' },
            { orderId: '2', nextSelectionOrderId: '3' },
            { orderId: '3', nextSelectionOrderId: '2' },
          ].forEach(({ orderId, nextSelectionOrderId }) => {
            it(`should select order with id: "${nextSelectionOrderId}" after successfully deleted order with id:"${orderId}"`, () => {
              orderIdsSubject.next(['1', '2', '3']);
              orderSubject.next(<OrderViewModel>{ id: orderId });
              ordersFacade.isDeleteOrderSuccess$ = of(<any>{});
              spyOn(ordersFacade, 'orderSelected');

              deleteOrderConfirmationSubject.next(true);

              expect(ordersFacade.orderSelected).toHaveBeenCalledWith(nextSelectionOrderId);
            });
          });

          it('should return previous page when all orders have been deleted', () => {
            orderIdsSubject.next(['1']);
            orderSubject.next(<OrderViewModel>{ id: '1' });
            ordersFacade.isDeleteOrderSuccess$ = of(<any>{});

            deleteOrderConfirmationSubject.next(true);

            expect(router.navigate).toHaveBeenCalledWith(['/orders']);
          });
        });

        describe('Delete Order Cancelled', () => {
          it('should not delete the order when delete order confirmation is cancelled', () => {
            deleteOrderConfirmationSubject.next(false);
            expect(ordersFacade.deleteOrder).not.toHaveBeenCalled();
          });
        });
      });
    });

    describe('Save Order', () => {
      let ordersFacade: OrdersFacade;
      let saveOrderToolbarItem: MEPToolbarItem;

      beforeEach(() => {
        ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'saveOrder');

        orderSubject.next({ id: 'test-order-id1' } as OrderViewModel);

        saveOrderToolbarItem = ordersToolbarItems[3];
      });

      it('should provide id to identify save toolbar item', () => {
        expect(saveOrderToolbarItem.id).toEqual('save-order-button');
      });

      it('should have translated text', () => {
        expect(saveOrderToolbarItem.text).toEqual('save');
      });

      describe('Save Order Click', () => {
        describe('Save Order', () => {
          let isSaveOrderSuccessSubject;
          let isSaveOrderFailureSubject;
          let toastService: MepToastService;

          beforeEach(() => {
            component.areExistingOrderLinesValid = true;
            isSaveOrderSuccessSubject = new Subject();
            ordersFacade.isSaveOrderSuccess$ = isSaveOrderSuccessSubject.asObservable();
            isSaveOrderFailureSubject = new Subject();
            ordersFacade.isSaveOrderFailure$ = isSaveOrderFailureSubject.asObservable();
            orderIdsSubject.next(['1', '2']);
            orderSubject.next(<OrderViewModel>{ id: '1' });
            toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'success');
            spyOn(toastService, 'error');
          });

          it('should show spinner when save order in progress', () => {
            const busySpinner = fixture.debugElement
              .query(By.directive(SpinnerDirective))
              .injector.get(SpinnerDirective);
            expect(busySpinner.mepSpinner).toBeTruthy();
          });

          describe('Save Order Success', () => {
            beforeEach(() => {
              saveOrderToolbarItem.itemClicked({});
              isSaveOrderSuccessSubject.next();
              fixture.detectChanges();
            });

            it('should stop the busy spinner when order is successfully saved', () => {
              const busySpinner = fixture.debugElement
                .query(By.directive(SpinnerDirective))
                .injector.get(SpinnerDirective);
              expect(busySpinner.mepSpinner).toBeFalsy();
            });

            it('should show toast message when order is successfully saved', () => {
              expect(toastService.success).toHaveBeenCalledWith('Save Order Success');
            });
          });

          describe('Save Order Failure', () => {
            beforeEach(() => {
              saveOrderToolbarItem.itemClicked({});
              isSaveOrderFailureSubject.next();
              fixture.detectChanges();
            });

            it('should stop the busy spinner when save order failed', () => {
              const busySpinner = fixture.debugElement
                .query(By.directive(SpinnerDirective))
                .injector.get(SpinnerDirective);
              expect(busySpinner.mepSpinner).toBeFalsy();
            });

            it('should show toast message when save order failed', () => {
              expect(toastService.error).toHaveBeenCalledWith('Save Order Failure');
            });
          });
        });

        it('should NOT display a warning dialog when there are zero quantity items AND status is Draft', () => {
          component.areExistingOrderLinesValid = false;
          component.onOrderStatusChanged(OrderStatusEnum.Draft);

          const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
          spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });

          saveOrderToolbarItem.itemClicked({});
          expect(confirmationDialog.customOkConfirmation).not.toHaveBeenCalled();
        });

        it('should display a warning dialog when there are zero quantity items AND status is NOT Draft', async () => {
          ordersFacade.orderLines$ = of([]);

          component.areExistingOrderLinesValid = false;
          component.onOrderStatusChanged(OrderStatusEnum.Submitted);

          const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
          spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });

          saveOrderToolbarItem.itemClicked({});

          expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
            'orders.zeroQtyItemsDialog.title',
            'orders.zeroQtyItemsDialog.message',
            'orders.zeroQtyItemsDialog.ok'
          );
        });
      });
    });

    describe('Send Order Button', () => {
      it('should use default custom button toolbar item', () => {
        const sendOrderButton = ordersToolbarItems[4];
        const expected = {
          ...defaultCustomButtonToolbarItem,
          id: 'send-order-button',
          text: 'Send Order',
          disableItem$: component.sendOrderButtonStatus$.pipe(map((status) => status.isDisabled)),
          tooltipText$: component.sendOrderButtonStatus$.pipe(map((status) => status.tooltipText)),
        };

        expect(sendOrderButton).toBeDefined();
        expect(sendOrderButton.id).toEqual(expected.id);
        expect(sendOrderButton.text).toEqual(expected.text);
      });

      it('onOrderEmailToSupplierCheckChanged event should change isEmailToSupplierCheckValid$', () => {
        component.onOrderEmailToSupplierCheckChanged(true);

        expect(component.isEmailToSupplierCheckValid$.value).toEqual(true);
      });

      it('onOrderRequiredDetailsValidationChanged event should change areRequiredOrderDetailsValid$', () => {
        component.onOrderRequiredDetailsValidationChanged(true);

        expect(component.areRequiredOrderDetailsValid$.value).toEqual(true);
      });

      it('onOrderLineQuantityValidationChanged event should change isUserModifiedOrderLineQuantityValid$', () => {
        component.onOrderLineQuantityValidationChanged(true);

        expect(component.isUserModifiedOrderLineQuantityValid$.value).toEqual(true);
      });

      describe('Status - Enabling and Tooltips', () => {
        it('sendOrderButtonStatus$ should call status calculation with according parameters when all order conditions are met', () => {
          const sendOrderButton = ordersToolbarItems[4];
          const calculateStatusSpy = spyOn(component, 'calculateSendOrderButtonStatus').and.callThrough();
          const validOrderLines = <any>[{ quantity: 10 }];
          const expectedStatus = { isDisabled: false, tooltipText: 'en.orders.sendOrder.enabledButtonTooltip' };
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.orderLines$ = of(validOrderLines);

          let actualStatus;
          let actualDisabled;
          let actualTooltip;
          component.sendOrderButtonStatus$.subscribe((status) => (actualStatus = status));
          sendOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
          sendOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

          orderLinesSubject.next(validOrderLines);
          component.isEmailToSupplierCheckValid$.next(true);
          component.areRequiredOrderDetailsValid$.next(true);
          component.isUserModifiedOrderLineQuantityValid$.next(true);
          component.ngOnInit();

          expect(calculateStatusSpy).toHaveBeenCalledWith(true, true, true);
          expect(actualStatus).toEqual(expectedStatus);
          expect(actualDisabled).toEqual(expectedStatus.isDisabled);
          expect(actualTooltip).toEqual(expectedStatus.tooltipText);
        });

        it('sendOrderButtonStatus$ should call status calculation with according parameters when email to supplier condition is not met', () => {
          const sendOrderButton = ordersToolbarItems[4];
          const calculateStatusSpy = spyOn(component, 'calculateSendOrderButtonStatus').and.callThrough();
          const validOrderLines = <any>[{ quantity: 10 }];
          const expectedStatus = {
            isDisabled: true,
            tooltipText: 'en.orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier',
          };
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.orderLines$ = of(validOrderLines);

          let actualStatus;
          let actualDisabled;
          let actualTooltip;
          component.sendOrderButtonStatus$.subscribe((status) => (actualStatus = status));
          sendOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
          sendOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

          orderLinesSubject.next(validOrderLines);
          component.isEmailToSupplierCheckValid$.next(false);
          component.areRequiredOrderDetailsValid$.next(true);
          component.isUserModifiedOrderLineQuantityValid$.next(true);
          component.ngOnInit();

          expect(calculateStatusSpy).toHaveBeenCalledWith(false, true, true);
          expect(actualStatus).toEqual(expectedStatus);
          expect(actualDisabled).toEqual(expectedStatus.isDisabled);
          expect(actualTooltip).toEqual(expectedStatus.tooltipText);
        });

        it('sendOrderButtonStatus$ should call status calculation with according parameters when required order details conditions are not met', () => {
          const sendOrderButton = ordersToolbarItems[4];
          const calculateStatusSpy = spyOn(component, 'calculateSendOrderButtonStatus').and.callThrough();
          const validOrderLines = <any>[{ quantity: 10 }];
          const expectedStatus = {
            isDisabled: true,
            tooltipText: 'en.orders.sendOrder.disabledButtonTooltipNeedValidOrderDetails',
          };
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.orderLines$ = of(validOrderLines);

          let actualStatus;
          let actualDisabled;
          let actualTooltip;
          component.sendOrderButtonStatus$.subscribe((status) => (actualStatus = status));
          sendOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
          sendOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

          orderLinesSubject.next(validOrderLines);
          component.isEmailToSupplierCheckValid$.next(true);
          component.areRequiredOrderDetailsValid$.next(false);
          component.isUserModifiedOrderLineQuantityValid$.next(true);
          component.ngOnInit();

          expect(calculateStatusSpy).toHaveBeenCalledWith(true, false, true);
          expect(actualStatus).toEqual(expectedStatus);
          expect(actualDisabled).toEqual(expectedStatus.isDisabled);
          expect(actualTooltip).toEqual(expectedStatus.tooltipText);
        });

        it('sendOrderButtonStatus$ should call status calculation with according parameters when order lines quantity condition is not met', () => {
          const sendOrderButton = ordersToolbarItems[4];
          const calculateStatusSpy = spyOn(component, 'calculateSendOrderButtonStatus').and.callThrough();
          const invalidOrderLines = <any>[{ quantity: 0 }];
          const expectedStatus = {
            isDisabled: true,
            tooltipText: 'en.orders.sendOrder.disabledButtonTooltipNeedValidOrderDetails',
          };
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.orderLines$ = of(invalidOrderLines);

          let actualStatus;
          let actualDisabled;
          let actualTooltip;
          component.sendOrderButtonStatus$.subscribe((status) => (actualStatus = status));
          sendOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
          sendOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

          orderLinesSubject.next(invalidOrderLines);
          component.isEmailToSupplierCheckValid$.next(true);
          component.areRequiredOrderDetailsValid$.next(true);
          component.isUserModifiedOrderLineQuantityValid$.next(false);
          component.ngOnInit();

          expect(calculateStatusSpy).toHaveBeenCalledWith(true, true, false);
          expect(actualStatus).toEqual(expectedStatus);
          expect(actualDisabled).toEqual(expectedStatus.isDisabled);
          expect(actualTooltip).toEqual(expectedStatus.tooltipText);
        });
      });
    });

    describe('Busy Spinner', () => {
      it('should show busy spinner after navigating to orders page', () => {
        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeTruthy();
      });

      it('should show busy spinner while loading order', () => {
        const isLoadOrderSubject = new Subject<any>();
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({
          accountNo: 'account-no-1',
          billingAddress: 'billing-address-1',
          bomName: 'bom-name-1',
          contactEmails: ['contact-email-1'],
          id: 'id-1',
          internalNotes: 'internal-notes-1',
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          purchaseOrderNo: 'purchase-order-no-1',
          requiredByDate: new Date(),
          shippingAddress: 'shipping-address-1',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-1',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
        });
        ordersFacade.isLoadOrder$ = isLoadOrderSubject.asObservable();
        fixture = TestBed.createComponent(OrdersComponent);
        fixture.detectChanges();

        isLoadOrderSubject.next({});
        fixture.detectChanges();

        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeTruthy();
      });

      it('should stop busy spinner while order details have been received', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({
          accountNo: 'account-no-1',
          billingAddress: 'billing-address-1',
          bomName: 'bom-name-1',
          contactEmails: ['contact-email-1'],
          id: 'id-1',
          internalNotes: 'internal-notes-1',
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          purchaseOrderNo: 'purchase-order-no-1',
          requiredByDate: new Date(),
          shippingAddress: 'shipping-address-1',
          status: OrderStatusEnum.Draft,
          supplierName: 'supplier-name-1',
          totalOrderCost: 1000,
          totalOrderQuantity: 10,
        });

        fixture = TestBed.createComponent(OrdersComponent);
        fixture.detectChanges();

        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeFalsy();
      });
    });

    describe('Breadcrumbs', () => {
      it('should save breadcrumbs which is from current navigation extras', () => {
        const router = TestBed.inject(Router);
        spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
          extras: <NavigationExtras>{
            state: {
              breadCrumbs: [
                {
                  name: 'orders',
                  path: '/orders',
                },
              ],
            },
          },
        });
        const ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'setOrdersBreadcrumbs');

        fixture = TestBed.createComponent(OrdersComponent);

        expect(ordersFacade.setOrdersBreadcrumbs).toHaveBeenCalledWith([
          {
            name: 'orders',
            path: '/orders',
          },
        ]);
      });

      it('should setup breadcrumbs with current page name', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.ordersBreadcrumbs$ = of([
          {
            path: '/orders',
            name: 'orders',
          },
        ]);

        fixture = TestBed.createComponent(OrdersComponent);
        fixture.detectChanges();

        const breadCrumbComponent = fixture.debugElement
          .query(By.directive(MepBreadcrumbComponent))
          .injector.get(MepBreadcrumbComponent);
        expect(breadCrumbComponent.breadcrumbList).toEqual([
          {
            path: '/orders',
            name: 'orders',
          },
          {
            path: null,
            name: 'ordering',
          },
        ]);
      });
    });

    describe('Candeactivate', () => {
      it('should select another order if no save changes happened on the current order', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'orderSelected');

        component.onOrderSelected('1');

        expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
      });

      it('should show unsaved changes dialog on another order selection while current order has changes', () => {
        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });
        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderDetailsComponent))
          .injector.get(OrderDetailsComponent);
        orderDetailsComponent.orderDetailsChanged.emit();

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.unsavedChangesWarningDialog.`;
        expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
          translationKey + 'title',
          translationKey + 'message',
          translationKey + 'continue',
          translationKey + 'cancel'
        );
      });

      it('should show unsaved changes dialog on another order selection while current order items have changes due to item deletion', () => {
        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });
        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderItemsComponent))
          .injector.get(OrderItemsComponent);
        orderDetailsComponent.orderLineDeleted.emit();

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.unsavedChangesWarningDialog.`;
        expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
          translationKey + 'title',
          translationKey + 'message',
          translationKey + 'continue',
          translationKey + 'cancel'
        );
      });

      it('should show unsaved changes dialog on another order selection while current order items have changes due to item edit', () => {
        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });
        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderItemsComponent))
          .injector.get(OrderItemsComponent);
        orderDetailsComponent.orderLineChanged.emit();

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.unsavedChangesWarningDialog.`;
        expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
          translationKey + 'title',
          translationKey + 'message',
          translationKey + 'continue',
          translationKey + 'cancel'
        );
      });

      it('should select another order if you click continue to discard changes happened on the current order', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        spyOn(ordersFacade, 'orderSelected');
        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(true) });
        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderDetailsComponent))
          .injector.get(OrderDetailsComponent);
        orderDetailsComponent.orderDetailsChanged.emit();

        component.onOrderSelected('1');

        expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
      });
    });
  });
});
