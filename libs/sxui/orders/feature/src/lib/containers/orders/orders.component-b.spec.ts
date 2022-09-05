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
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { EMPTY, of, ReplaySubject, Subject } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { Router } from '@angular/router';

fdescribe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;
  beforeEach(
    waitForAsync(() => {
      const projectsFacadeStub = MockService(SxuiProjectsFacade, {
        selectedProject$: of(<any>{}),
        selectedBom$: of(<any>{}),
      });

      const ordersFacadeStub = MockService(OrdersFacade, {
        activeOrderLines$: EMPTY,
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

      const confirmationDialogStub = MockService(MepConfirmationDialogService, {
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
    })
  );

  const initComponent = () => {
    fixture = TestBed.createComponent(OrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  const mockTranslateObject = (translationKey, translationValue) => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translateObject = jasmine
      .createSpy('translateObject')
      .withArgs(jasmine.any(String))
      .and.returnValue(undefined)
      .withArgs(translationKey)
      .and.returnValue(translationValue);
  };

  describe('Return to BOM', () => {
    it('should be first item in the toolbar', () => {
      initComponent();

      const returnToBOM = component.ordersToolbarItems[0];

      expect(returnToBOM.location).toEqual('before');
    });

    it('should navigate to BOM when clicked', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      initComponent();
      component.breadCrumbs = [ { name: '', path: '/bom'}, { name: '', path: 'orders' }]

      // Act
      component.performReturnToBom();
    
      // Assert
      expect(router.navigate).toHaveBeenCalledWith(['/bom']);
    });
  });

  describe('Save Order', () => {
    describe('Button', () => {
      it('should provide an id to identify save toolbar item', () => {
        initComponent();

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        expect(saveOrderToolbarItem.id).toEqual('save-order-button');
      });

      it('should have translated text', () => {
        mockTranslateObject('orders.save', 'save');
        initComponent();

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        expect(saveOrderToolbarItem.text).toEqual('save');
      });

      it('should show spinner when clicked and save is in-progress', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 10 }]);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');
        initComponent();

        component.onOrderDetailsValidationChanged({ isFormValid: false });
        component.onOrderLineEditingChanged(false);

        // Act
        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked(null);

        // Assert
        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeTruthy();
      });
    });

    describe('Validation', () => {
      it('should ignore the save request if an order line is currently being edited ', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 10 }]);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');
        initComponent();

        component.onOrderDetailsValidationChanged({ isFormValid: false });
        component.onOrderLineEditingChanged(true);

        // Act
        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked(null);

        // Assert
        expect(ordersFacade.saveOrder).not.toHaveBeenCalled();
      });

      it('should display a warning dialog when there are zero quantity items AND status is NOT Draft', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({ status: OrderStatusEnum.Draft } as any);
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 0 }]);

        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });

        initComponent();
        component.onOrderStatusChanged(OrderStatusEnum.Submitted);

        // Act
        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Assert
        expect(confirmationDialog.customOkConfirmation).toHaveBeenCalledWith(
          'orders.zeroQtyItemsDialog.title',
          'orders.zeroQtyItemsDialog.message',
          'orders.zeroQtyItemsDialog.ok'
        );
      });

      it('should NOT display the dialog when there are zero quantity items AND status is Draft', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({ status: OrderStatusEnum.Submitted } as any);
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 0 }]);

        const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
        spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });

        initComponent();
        component.onOrderStatusChanged(OrderStatusEnum.Draft);

        // Act
        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Assert
        expect(confirmationDialog.customOkConfirmation).not.toHaveBeenCalled();
      });
    });

    describe('Success', () => {
      const saveSuccessSubject = new Subject<boolean>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSaveOrderSuccess$ = saveSuccessSubject.asObservable();
        ordersFacade.isSaveOrderFailure$ = new Subject<boolean>().asObservable();
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 10 }]);
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component.isBusy = true;
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isFormValid: true });
        component.onOrderLineEditingChanged(false);

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Act
        saveSuccessSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      it('should show toast message', () => {
        const toastService = TestBed.inject(MepToastService);
        toastService.success = jasmine.createSpy('success');

        mockTranslateObject('orders.saveOrderSuccess', 'Save Order Success');

        initComponent();
        component.onOrderDetailsValidationChanged({ isFormValid: true });
        component.onOrderLineEditingChanged(false);

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Act
        saveSuccessSubject.next(true);
        fixture.detectChanges();

        expect(toastService.success).toHaveBeenCalledWith('Save Order Success');
      });
    });

    describe('Failure', () => {
      const saveFailureSubject = new Subject<boolean>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSaveOrderSuccess$ = new Subject<boolean>().asObservable();
        ordersFacade.isSaveOrderFailure$ = saveFailureSubject.asObservable();
        ordersFacade.activeOrderLines$ = of(<any>[{ quantity: 10 }]);
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component.isBusy = true;
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isFormValid: true });
        component.onOrderLineEditingChanged(false);

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Act
        saveFailureSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      it('should show toast message', () => {
        const toastService = TestBed.inject(MepToastService);
        toastService.error = jasmine.createSpy('error');

        mockTranslateObject('orders.saveOrderFailure', 'Save Order Failure');

        initComponent();
        component.onOrderDetailsValidationChanged({ isFormValid: true });
        component.onOrderLineEditingChanged(false);

        const saveOrderToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'save-order-button');
        saveOrderToolbarItem.itemClicked({});

        // Act
        saveFailureSubject.next(true);
        fixture.detectChanges();

        expect(toastService.error).toHaveBeenCalledWith('Save Order Failure');
      });
    });
  });

  describe('Candeactivate', () => {
    it('should select another order if no save changes happened on the current order', () => {
      initComponent();

      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'orderSelected');

      component.onOrderSelected('1');

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });

    it('should show unsaved changes dialog on another order selection while current order has changes', () => {
      const confirmationDialog = TestBed.inject(MepConfirmationDialogService);
      spyOn(confirmationDialog, 'customOkConfirmation').and.returnValue({ afterClosed$: of(false) });

      initComponent();

      const orderDetailsComponent = fixture.debugElement
        .query(By.directive(OrderDetailsComponent))
        .injector.get(OrderDetailsComponent);
      orderDetailsComponent.detailsChanged.emit();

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

      initComponent();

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

      initComponent();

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

      initComponent();

      const orderDetailsComponent = fixture.debugElement
        .query(By.directive(OrderDetailsComponent))
        .injector.get(OrderDetailsComponent);
      orderDetailsComponent.detailsChanged.emit();

      component.onOrderSelected('1');

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });
  });
});
