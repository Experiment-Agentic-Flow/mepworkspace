import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationBreadcrumbsComponent, SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { EMPTY, of, Subject } from 'rxjs';
import { OrdersComponent } from './orders.component';
import {
  defaultSecondaryButtonToolbarItem,
  MepToolbarComponent,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum } from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from '../../components/order-selection/order-selection.component';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { Navigation, NavigationExtras, Router } from '@angular/router';
import { featureScopeName } from '../../transloco.scope';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;

  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = MockService(SxuiProjectsFacade, {
        selectedProject$: of(<any>{}),
        selectedBom$: of(<any>{}),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        order$: EMPTY,
        isLoadOrder$: EMPTY,
        orderIds$: EMPTY,
        ordersBreadcrumbs$: EMPTY,
        orderSelected: () => {},
      });

      const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
        isTranslationLoaded$: of(true),
      });

      const confirmationDialogStub = MockService(MepConfirmationDialogService, {
        customOkConfirmation: () => ({
          afterClosed$: EMPTY,
        }),
      });

      const routerStub = MockService(Router);

      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
        declarations: [
          OrdersComponent,
          MockComponent(OrderDetailsComponent),
          MockComponent(OrderItemsComponent),
          MockComponent(NavigationBreadcrumbsComponent),
          MockComponent(MepToolbarComponent),
          MockComponent(SpinnerDirective),
          MockComponent(OrderSelectionComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: Router, useFactory: () => routerStub },
          { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
          { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
          { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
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
    beforeEach(() => {
      orderIdsSubject = new Subject();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderIds$ = orderIdsSubject.asObservable();
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'orders.returnToBOM') {
          return <any>'returnToBOM';
        }
        if (key === 'orders.save') {
          return <any>'save';
        }

        return <any>'';
      });
      fixture = TestBed.createComponent(OrdersComponent);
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
        const router = TestBed.inject(Router);
        spyOn(router, 'navigate');

        component.performReturnToBom();

        expect(router.navigate).toHaveBeenCalledWith(['/bom']);
      });
    });

    describe('Save Button', () => {
      it('should use default secondary toolbar button', () => {
        const saveButton = ordersToolbarItems[1];

        expect(saveButton).toEqual(jasmine.objectContaining({ ...defaultSecondaryButtonToolbarItem }));
      });

      it('should have translated text', () => {
        const saveButton = ordersToolbarItems[1];

        expect(saveButton.text).toEqual('save');
      });
    });

    describe('Order Selection', () => {
      let orderSelectionToolbarItem: MEPToolbarItem;

      beforeEach(() => {
        orderSelectionToolbarItem = ordersToolbarItems[2];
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
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translateObject').and.callFake((key) => {
        if (key === 'orders.ordering') {
          return 'ordering';
        }

        return <any>'';
      });

      fixture = TestBed.createComponent(OrdersComponent);
      fixture.detectChanges();

      const breadCrumbComponent = fixture.debugElement
        .query(By.directive(NavigationBreadcrumbsComponent))
        .injector.get(NavigationBreadcrumbsComponent);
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

    it('should show unsaved changes dialog on another order selection while current order items has changes due to item deletion', () => {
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

    it('should show unsaved changes dialog on another order selection while current order items has changes due to item edit', () => {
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
