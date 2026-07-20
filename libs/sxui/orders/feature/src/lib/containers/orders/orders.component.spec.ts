import { provideMockActions } from '@ngrx/effects/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { Location } from '@angular/common';
import { SpyLocation } from '@angular/common/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { OrdersComponent } from './orders.component';
import {
  defaultCustomButtonToolbarItem,
  MepToolbarComponent,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import {
  DeliveryMethodEnum,
  ErpSync,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  Paginated,
  PhaseTypeEnum,
  ProgressStatusEnum,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { OrderSelectionComponent } from '../../components/order-selection/order-selection.component';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import {
  defaultDialogOptions,
  MEPDialogOptions,
  MepDialogService,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BehaviorSubject, EMPTY, Observable, of, ReplaySubject, Subject } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ActivatedRoute, Navigation, NavigationExtras, Router } from '@angular/router';
import { StateService } from '../../application-services/state.service';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';
import { PROCUREMENT_ORDER_BASE_URI } from '@hcworkspace/sxui/orders/tokens';
import { ProcurementProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { RelationshipResponse, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { OrderItemsCardComponent } from '../../components/order-items-card/order-items-card.component';
import { OrderDetailsCardComponent } from '../../components/order-details-card/order-details-card.component';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('OrdersComponent', () => {
  let component: OrdersComponent;
  let fixture: ComponentFixture<OrdersComponent>;
  let mockOrderLineResponse: Paginated<OrderLineResponse>;
  let actions$: Subject<any>;
  let mockOrderLinesResponse: Paginated<OrderLineResponse>;
  let isUpdatedBomLineSuccessSubject: Subject<any>;
  let isUpdatedBomLineFailureSubject: Subject<any>;
  let mockOrder: OrderResponse;
  let mockAddress: CivicAddress;
  let mockErp: ErpSync;
  let mockSelectedProject: ProcurementProjectResponse;
  let mockRelationships: Paginated<RelationshipResponse>;

  beforeEach(waitForAsync(() => {
    actions$ = new Subject();

    isUpdatedBomLineSuccessSubject = new Subject();
    isUpdatedBomLineFailureSubject = new Subject();

    mockAddress = {
      address1: 'address-1',
      address2: 'address-2',
      stateProvince: 'state',
      city: 'city',
      postalCode: 'postalCode',
      country: 'country',
    } as CivicAddress;

    mockErp = {
      status: { value: ProgressStatusEnum.Completed },
      vendorCode: 'vendorCode',
      glCode: 'glCode',
      erpJobCode: 'erpJobCode',
      syncDateTime: new Date('2023-03-20T06:29:18.247Z'),
    } as ErpSync;

    mockOrder = {
      accountNumber: 'account-no-1',
      billing: mockAddress,
      bomName: 'bom-name-1',
      contactEmails: ['contact-email-1'],
      erpSync: mockErp,
      id: 'id-1',
      internalNotes: 'internal-notes-1',
      isDigital: true,
      isEmailToSupplier: false,
      projectName: 'project-name-1',
      projectId: 'project-id-1',
      number: 'purchase-order-no-1',
      requiredByDate: new Date(),
      delivery: mockAddress,
      status: { value: OrderStatusEnum.ChangesPending },
      supplierId: 'supplier-id',
      supplierName: 'supplier-name-1',
      totalCost: 1000,
      totalQuantity: 10,
      lastModified: new Date(),
    } as OrderResponse;

    mockOrderLineResponse = {
      items: [
        {
          id: 'id-1',
          supplierQuantity: 5,
          supplierPrice: 10,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 10,
            quantity: 10,
            totalPrice: 10,
          },
          responsePricing: {
            currency: 'USD',
            unitPrice: 100,
            uomQuantity: 100,
            quantity: 10,
            totalPrice: 10,
          },
        },
      ],
      itemCount: 2,
      totalItems: 2,
      totalPages: 1,
      pageNumber: 1,
    } as Paginated<OrderLineResponse>;

    mockOrderLinesResponse = {
      items: [
        {
          id: 'id-1',
          supplierQuantity: 5,
          supplierPrice: 10,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 10,
            quantity: 10,
            totalPrice: 10,
          },
          responsePricing: {
            currency: 'USD',
            unitPrice: 100,
            uomQuantity: 100,
            quantity: 10,
            totalPrice: 10,
          },
          resolution: ResolutionEnum.Accepted,
        },
        {
          id: 'id-2',
          supplierQuantity: 5,
          supplierPrice: 10,
          requestPricing: {
            currency: 'USD',
            unitPrice: 10,
            uomQuantity: 10,
            quantity: 10,
            totalPrice: 10,
          },
          responsePricing: {
            currency: 'USD',
            unitPrice: 100,
            uomQuantity: 100,
            quantity: 10,
            totalPrice: 11,
          },
          resolution: ResolutionEnum.Declined,
        },
      ],
      itemCount: 2,
      totalItems: 2,
      totalPages: 1,
      pageNumber: 1,
    } as Paginated<OrderLineResponse>;

    mockSelectedProject = {
      id: 'id',
      name: 'name',
      rootId: 'rootId',
      procurement: {
        erpJobCode: 'erpJobCode',
        estimator: 'estimator',
        projectManager: 'projectManager',
        accountProjectId: 'accountProjectId',
        internalProjectId: 'internalProjectId',
        suppliers: [],
      },
    } as ProcurementProjectResponse;

    mockRelationships = {
      items: [
        {
          id: '1',
          distributor: {
            id: 'distributor-id-1',
            name: 'Distributor one',
            url: 'url-test',
          },
          status: RelationshipStatus.Approved,
          erpVendorCode: '1234',
        },
        {
          id: '2',
          distributor: {
            id: 'distributor-id-2',
            name: 'Distributor two',
            url: 'url-test',
          },
          status: RelationshipStatus.Approved,
        },
      ],
      totalItems: 2,
      totalPages: 1,
      itemCount: 2,
      pageNumber: 1,
      pageSize: 25,
    } as Paginated<RelationshipResponse>;

    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedProject$: of(<any>{}),
      selectedBom$: of(<any>{}),
    });

    const navigationFacadeStub = {
      menuType$: EMPTY,
      isMenuTypeLoaded$: EMPTY,
      activeMenu$: EMPTY,
      setActiveMenu: () => {},
    };

    const ordersFacadeStub = MockService(OrdersFacade, {
      activeOrderLines$: EMPTY,
      order$: EMPTY,
      orderSummaries$: EMPTY,
      orderLines$: EMPTY,
      isLoadOrder$: EMPTY,
      orderIds$: EMPTY,
      ordersBreadcrumbs$: EMPTY,
      isDeleteOrderSuccess$: EMPTY,
      isDeleteOrderFailure$: EMPTY,
      isSaveOrderSuccess$: EMPTY,
      isSaveOrderFailure$: EMPTY,
      isSendOrderSuccess$: EMPTY,
      isSendOrderFailure$: EMPTY,
      isUpdatedBomLineSuccess$: EMPTY,
      isUpdatedBomLineFailure$: EMPTY,
      isLoadOrderSuccess$: EMPTY,
      orderSelected: () => {},
      deleteOrder: () => {},
      deleteOrderLine: () => {},
      orderDetailsChanged: () => {},
      saveOrder: () => {},
      sendOrder: () => {},
      loadOrdersByOrderIds: () => {},
    });

    ordersFacadeStub.isUpdatedBomLineSuccess$ = isUpdatedBomLineSuccessSubject.asObservable();
    ordersFacadeStub.isUpdatedBomLineFailure$ = isUpdatedBomLineFailureSubject.asObservable();

    const stateServiceStub = MockService(StateService, {
      customer$: EMPTY,
      selectedProject$: EMPTY,
      deleteOrderCompleted$: EMPTY,
      relationships$: EMPTY,
      sessionToken$: EMPTY,
      getProject: () => mockSelectedProject,
      loadRelationships: () => {},
      loadContacts: () => {},
      loadErpRegistrations: () => {},
      updateBomLine: () => {},
      createHubConnection: () => {},
      stopExistingHubConnection: () => {},
    });

    const ordersTranslocoLoadServiceStub = MockService(OrdersTranslocoLoadService, {
      isTranslationLoaded$: of(true),
    });

    const dialogServiceStub = MockService(MepDialogService, {
      customDialog: () => ({
        afterClosed$: EMPTY,
      }),
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    const orderServiceStub = MockService(OrderService, {
      createOrders: () => EMPTY,
      getOrderById: () => EMPTY,
      getOrderSummaries: () => EMPTY,
      getOrderLinesByOrderId: () => EMPTY,
      calculateOrderLineTotalPrice: () => EMPTY,
      deleteOrder: () => EMPTY,
      updateOrder: () => EMPTY,
      sendOrder: () => EMPTY,
    });

    const featureFlagsApiStub = <any>{
      featureFlagData$: of(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      declarations: [
        OrdersComponent,
        MockComponent(OrderDetailsComponent),
        MockComponent(OrderItemsComponent),
        MockComponent(MepBreadcrumbComponent),
        MockComponent(MepToolbarComponent),
        MockDirective(SpinnerDirective),
        MockComponent(OrderSelectionComponent),
        MockComponent(OrderItemsCardComponent),
        MockComponent(OrderDetailsCardComponent),
      ],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrdersTranslocoLoadService, useFactory: () => ordersTranslocoLoadServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Location, useClass: SpyLocation },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: FeatureFlagsApi, useFactory: () => MockService(FeatureFlagsApi, featureFlagsApiStub) },
        { provide: OrderService, useFactory: () => orderServiceStub },
        { provide: PROCUREMENT_ORDER_BASE_URI, useFactory: () => 'http://procurementorder' },
        provideMockActions(() => actions$),
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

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

  const getMepSpinnerDirective = () =>
    fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

  describe('Set MenuType', () => {
    let navigationFacade: NavigationFacade;

    beforeEach(() => {
      navigationFacade = TestBed.inject(NavigationFacade);
      spyOn(navigationFacade, 'setActiveMenu');

      navigationFacade.setActiveMenu(['menuTest']);
    });

    afterEach(() => {
      sessionStorage.clear();
    });

    it('should set active menu to menuProjects when the previous route is orders/quoteandorderlist', () => {
      sessionStorage.setItem('previousRoute', JSON.stringify({ route: '/orders/quoteandorderlist' }));

      initComponent();

      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith(['menuProjects']);
    });

    it('should not change active menu to menuProjects when the previous route is NOT orders/quoteandorderlist', () => {
      sessionStorage.setItem('previousRoute', JSON.stringify({ route: 'test' }));

      initComponent();

      expect(navigationFacade.setActiveMenu).not.toHaveBeenCalledWith(['menuProjects']);
    });
  });

  describe('Load Orders By Order Ids', () => {
    it('should load orders by order ids which is from route query params', () => {
      const route = TestBed.inject(ActivatedRoute);
      route.queryParams = of({ ids: ['1', '2'] });
      const ordersFacade = TestBed.inject(OrdersFacade);
      const loadOrderByOrderIdsSpyOn = spyOn(ordersFacade, 'loadOrdersByOrderIds');

      initComponent();

      expect(loadOrderByOrderIdsSpyOn.calls.all()[0].args[0]).toEqual(['1', '2']);
    });

    it('should change to array if orderIds which from query params is string', () => {
      const route = TestBed.inject(ActivatedRoute);
      route.queryParams = of({ ids: '1' });
      const ordersFacade = TestBed.inject(OrdersFacade);
      const loadOrderByOrderIdsSpyOn = spyOn(ordersFacade, 'loadOrdersByOrderIds');

      initComponent();

      expect(loadOrderByOrderIdsSpyOn.calls.all()[0].args[0]).toEqual(['1']);
    });

    it('should not load orders if orderIds undefined from query prams', () => {
      const route = TestBed.inject(ActivatedRoute);
      route.queryParams = of({});
      const ordersFacade = TestBed.inject(OrdersFacade);
      const loadOrderByOrderIdsSpyOn = spyOn(ordersFacade, 'loadOrdersByOrderIds');

      initComponent();

      expect(loadOrderByOrderIdsSpyOn.calls.all().length).toEqual(0);
    });
  });

  describe('Return to Orders Button', () => {
    it('should be first item in the toolbar', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'getCurrentNavigation').and.returnValue(<Navigation>{
        previousNavigation: <NavigationExtras>{
          finalUrl: '/orders/myorders',
        },
      });

      sessionStorage.setItem('displayBreadCrumbs', JSON.stringify(false));

      initComponent();
      component['setupToolbar']();

      const returnToOrders = component.ordersToolbarItems[0];

      expect(returnToOrders.location).toEqual('before');
    });

    it('should navigate back from current location when clicked', () => {
      const location = TestBed.inject(Location);
      spyOn(location, 'back');
      initComponent();

      component.navigateToPreviousPage();

      expect(location.back).toHaveBeenCalled();
    });
  });

  describe('Order Selection', () => {
    const getOrderSelectionToolbarItem = () => component.ordersToolbarItems.find((x) => x.id === 'orderSelection');

    it('should assign id for order selection', () => {
      initComponent();
      component['setupToolbar']();
      const orderSelectionToolbarItem = getOrderSelectionToolbarItem();
      expect(orderSelectionToolbarItem.id).toEqual('orderSelection');
    });

    it('should place order selection center of the toolbar', () => {
      initComponent();
      component['setupToolbar']();
      const orderSelectionToolbarItem = getOrderSelectionToolbarItem();
      expect(orderSelectionToolbarItem.location).toEqual('center');
    });

    it('should assign order selection component as html template ref', () => {
      initComponent();
      component['setupToolbar']();
      const orderSelectionToolbarItem = getOrderSelectionToolbarItem();
      expect(orderSelectionToolbarItem.htmlTemplateRef).toEqual(fixture.componentInstance.orderSelectionComponent);
    });

    it('should hide order selection toolbar item when there is less than equal one order', () => {
      const orderIdSubject = new BehaviorSubject<string[]>(['1', '2']);
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderIds$ = orderIdSubject.asObservable();
      initComponent();
      component['setupToolbar']();

      const orderSelectionToolbarItem = getOrderSelectionToolbarItem();
      let emits: boolean[] = [];
      orderSelectionToolbarItem.hideItem$.subscribe((result) => emits.push(result));
      orderIdSubject.next(['1']);

      expect(emits).toEqual([false, true]);
    });
  });

  describe('Delete Order/Quote Button', () => {
    describe('Delete Order/Quote Button Click', () => {
      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it(`should show the delete ${phaseType} confirmation dialog`, () => {
          const dialogService = TestBed.inject(MepDialogService);
          spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });
          initComponent();
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          // Act
          component.deleteFromOrderDetailsPage();

          // Assert
          expect(dialogService.customDialog).toHaveBeenCalledWith({
            title: `orders.delete${phaseType}Confirmation.title`,
            message: `orders.delete${phaseType}Confirmation.message`,
            primaryButtonText: `orders.delete${phaseType}Confirmation.continue`,
            secondaryButtonText: `orders.delete${phaseType}Confirmation.cancel`,
            isCloseDisabled: defaultDialogOptions.isCloseDisabled,
            dialogHeight: defaultDialogOptions.dialogHeight,
            dialogMinHeight: defaultDialogOptions.dialogMinHeight,
            dialogWidth: defaultDialogOptions.dialogWidth,
          } as MEPDialogOptions);
        });
      });

      describe('Delete Order/Quote Confirmed', () => {
        beforeEach(() => {
          const dialogService = TestBed.inject(MepDialogService);
          dialogService.customDialog = jasmine.createSpy('customDialog').and.returnValue({ afterClosed$: of(true) });

          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.order$ = of({ id: '1', statue: { value: OrderStatusEnum.Draft } } as any);
          ordersFacade.orderIds$ = of(<any>['1', '2', '3']);
        });

        it('should show spinner when delete order/quote in progress', () => {
          initComponent();
          component.isBusy = false;
          fixture.detectChanges();

          // Act
          component.deleteFromOrderDetailsPage();
          fixture.detectChanges();

          // Assert
          const busySpinner = getMepSpinnerDirective();
          expect(busySpinner.mepSpinner).toBeTruthy();
        });

        it('should delete the order/quote when the user confirms on the delete order/quote prompt', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.deleteOrder = jasmine.createSpy('deleteOrder');
          initComponent();

          // Act
          component.deleteFromOrderDetailsPage();
          fixture.detectChanges();

          expect(ordersFacade.deleteOrder).toHaveBeenCalledWith('1');
        });

        describe('Delete Order/Quote Success', () => {
          let isDeleteOrderSuccessSubject;
          let deleteOrderCompletedSubject;
          let stateService: StateService;

          beforeEach(() => {
            isDeleteOrderSuccessSubject = new Subject();
            deleteOrderCompletedSubject = new Subject();
            const ordersFacade = TestBed.inject(OrdersFacade);
            stateService = TestBed.inject(StateService);

            ordersFacade.isDeleteOrderSuccess$ = isDeleteOrderSuccessSubject.asObservable();
            ordersFacade.orderIds$ = of(['1']);
            stateService.deleteOrderCompleted$ = deleteOrderCompletedSubject.asObservable();
          });

          it('should stop the busy spinner and the hubConnection when order/quote is successfully deleted', () => {
            initComponent();

            const createHubSpy = spyOn(stateService, 'createHubConnection');
            const stopHubSpy = spyOn(stateService, 'stopExistingHubConnection');

            // Act
            component.deleteFromOrderDetailsPage();
            isDeleteOrderSuccessSubject.next();
            deleteOrderCompletedSubject.next();
            fixture.detectChanges();

            // Assert
            const busySpinner = fixture.debugElement
              .query(By.directive(SpinnerDirective))
              .injector.get(SpinnerDirective);
            expect(busySpinner.mepSpinner).toBeFalsy();
            expect(createHubSpy).toHaveBeenCalled();
            expect(stopHubSpy).toHaveBeenCalled();
          });

          [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
            it(`should show toast message when ${phaseType.toLowerCase} is successfully deleted`, () => {
              mockTranslateObject(`orders.delete${phaseType}Success`, `Delete ${phaseType} Success`);
              const toastService = TestBed.inject(MepToastService);
              toastService.success = jasmine.createSpy('success');
              initComponent();

              // Act
              component.deleteFromOrderDetailsPage();
              component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
              isDeleteOrderSuccessSubject.next();
              deleteOrderCompletedSubject.next();

              // Assert
              expect(toastService.success).toHaveBeenCalledWith(`Delete ${phaseType} Success`);
            });
          });
        });

        describe('Delete Order/Quote Failure', () => {
          let isDeleteOrderFailureSubject: Subject<void>;

          beforeEach(() => {
            isDeleteOrderFailureSubject = new Subject();
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.isDeleteOrderFailure$ = isDeleteOrderFailureSubject as Observable<any>;
          });

          it('should stop the busy spinner when order/quote deletion failed', () => {
            initComponent();

            component.isBusy = true;
            fixture.detectChanges();

            // Act
            component.deleteFromOrderDetailsPage();
            const stateService = TestBed.inject(StateService);
            const stopHubSpy = spyOn(stateService, 'stopExistingHubConnection');
            isDeleteOrderFailureSubject.next();
            fixture.detectChanges();

            // Assert
            const busySpinner = fixture.debugElement
              .query(By.directive(SpinnerDirective))
              .injector.get(SpinnerDirective);
            expect(busySpinner.mepSpinner).toBeFalsy();
            expect(stopHubSpy).toHaveBeenCalled();
          });

          [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
            it(`should show toast message when ${phaseType} deletion failed`, () => {
              mockTranslateObject(`orders.delete${phaseType}Failure`, `Delete ${phaseType} Failure`);
              const toastService = TestBed.inject(MepToastService);
              toastService.error = jasmine.createSpy('success');
              initComponent();

              // Act
              component.deleteFromOrderDetailsPage();
              component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
              isDeleteOrderFailureSubject.next();

              // Assert
              expect(toastService.error).toHaveBeenCalledWith(`Delete ${phaseType} Failure`);
            });
          });
        });
      });

      describe('Select Next Order/Return to previous page After Delete Success', () => {
        let orderIdsSubject: Subject<string[]>;
        let orderSubject: Subject<OrderResponse>;
        let deleteSuccessSubject: Subject<void>;
        let deleteOrderCompletedSubject: Subject<boolean>;
        let isSendToERPEnabledSubject: Subject<boolean>;

        beforeEach(() => {
          orderIdsSubject = new Subject();
          orderSubject = new Subject();
          deleteSuccessSubject = new Subject();
          deleteOrderCompletedSubject = new Subject();
          isSendToERPEnabledSubject = new Subject();
          const ordersFacade = TestBed.inject(OrdersFacade);
          const stateService = TestBed.inject(StateService);

          ordersFacade.orderIds$ = orderIdsSubject.asObservable();
          ordersFacade.order$ = orderSubject.asObservable();
          ordersFacade.isDeleteOrderSuccess$ = deleteSuccessSubject as Observable<any>;
          stateService.deleteOrderCompleted$ = deleteOrderCompletedSubject.asObservable();
          stateService.isSendToERPEnabled$ = isSendToERPEnabledSubject.asObservable();

          spyOn(stateService, 'createHubConnection');
          spyOn(stateService, 'stopExistingHubConnection');

          const dialogService = TestBed.inject(MepDialogService);
          dialogService.customDialog = jasmine.createSpy('customDialog').and.returnValue({ afterClosed$: of(true) });
        });

        [
          { orderId: '1', nextSelectionOrderId: '2' },
          { orderId: '2', nextSelectionOrderId: '3' },
          { orderId: '3', nextSelectionOrderId: '2' },
        ].forEach(({ orderId, nextSelectionOrderId }) => {
          it(`should select order with id: "${nextSelectionOrderId}" after successfully deleted order with id:"${orderId}"`, () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            spyOn(ordersFacade, 'orderSelected');
            initComponent();
            orderIdsSubject.next(['1', '2', '3']);
            orderSubject.next(<OrderResponse>{ id: orderId, status: { value: OrderStatusEnum.Draft } });

            // Act
            component.deleteFromOrderDetailsPage();
            deleteSuccessSubject.next();
            deleteOrderCompletedSubject.next(true);

            expect(ordersFacade.orderSelected).toHaveBeenCalledWith(nextSelectionOrderId);
          });
        });

        it('should return previous page when all orders have been deleted', () => {
          const location = TestBed.inject(Location);
          spyOn(location, 'back');

          initComponent();

          orderIdsSubject.next(['1']);
          orderSubject.next(<OrderResponse>{ id: '1', status: { value: OrderStatusEnum.Draft } });

          component.deleteFromOrderDetailsPage();
          deleteSuccessSubject.next();
          deleteOrderCompletedSubject.next(true);

          expect(location.back).toHaveBeenCalled();
        });
      });

      describe('Delete Order/Quote Cancelled', () => {
        it('should not delete the order/quote when delete order/quote confirmation is cancelled', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.order$ = of({ id: '1' } as any);
          ordersFacade.orderIds$ = of(<any>['1']);
          ordersFacade.deleteOrder = jasmine.createSpy('deleteOrder');

          const dialogService = TestBed.inject(MepDialogService);
          dialogService.customDialog = jasmine.createSpy('customDialog').and.returnValue({ afterClosed$: of(false) });

          initComponent();

          // Act
          component.deleteFromOrderDetailsPage();

          expect(ordersFacade.deleteOrder).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('Save Order/Quote', () => {
    describe('Button', () => {
      it('should provide an id to identify save toolbar item', () => {
        initComponent();
        component['setupToolbar']();
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        expect(saveToolbarItem.id).toEqual('saveButton');
      });

      it('should have translated text', () => {
        mockTranslateObject('orders.save', 'save');
        initComponent();
        component['setupToolbar']();
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        expect(saveToolbarItem.text).toEqual('save');
      });

      it('should show spinner when clicked and save is in-progress', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as OrderResponse);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;
        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        // Act
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked(null);
        fixture.detectChanges();

        // Assert
        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeTruthy();
      });

      it('should set lastModifiedDate and modifiedBy when clicked', () => {
        const stateService = TestBed.inject(StateService);
        const ordersFacade = TestBed.inject(OrdersFacade);
        const saveSuccessSubject = new Subject<any>();
        ordersFacade.isSaveOrderSuccess$ = saveSuccessSubject.asObservable();
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as OrderResponse);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');
        const orderDetailsChangedSpy = spyOn(ordersFacade, 'orderDetailsChanged');
        stateService.sessionToken$ = of<SessionToken>({ name: 'Trimble Tech' } as SessionToken);

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;
        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked(null);
        fixture.detectChanges();
        saveSuccessSubject.next(true);

        const now = new Date();

        expect(component.order.lastModified.toTimeString()).toEqual(now.toTimeString());
        expect(component.order.modifiedBy).toEqual('Trimble Tech');
        expect(orderDetailsChangedSpy).toHaveBeenCalledTimes(1);
      });
    });

    describe('Validation', () => {
      it('should ignore the save request if an order line is currently being edited ', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as any);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');
        initComponent();
        component['setupToolbar']();

        component.onOrderDetailsValidationChanged({ isValid: false });
        component.onOrderLineEditingChanged(true);

        // Act
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked(null);

        // Assert
        expect(ordersFacade.saveOrder).not.toHaveBeenCalled();
      });

      it('should ignore the save request when there is no order line currently being edited and the form is invalid with order status NOT Draft', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Submitted } } as any);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');
        initComponent();
        component['setupToolbar']();

        component.onOrderDetailsValidationChanged({ isValid: false });
        component.onOrderLineEditingChanged(false);

        // Act
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked(null);

        // Assert
        expect(ordersFacade.saveOrder).not.toHaveBeenCalled();
      });

      it('should call the save request when there is no order line currently being edited and the form is invalid with order status Draft', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as any);
        ordersFacade.saveOrder = jasmine.createSpy('saveOrder');

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;
        component.onOrderDetailsValidationChanged({ isValid: false });
        component.onEditingOrderLineSavedInGrid();

        // Act
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked(null);

        // Assert
        expect(ordersFacade.saveOrder).toHaveBeenCalled();
      });

      it('should set requiredByDate to null if there is minDate as 0001 year', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as any);

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;
        component.onOrderDetailsValidationChanged({ isValid: false });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        component.order.requiredByDate = new Date('0001-01-01T00:00:00Z');
        saveToolbarItem.itemClicked(null);

        expect(component.order.requiredByDate).toEqual(null);
      });

      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it(`should display a warning dialog when there are zero quantity items, phaseType is ${phaseType} AND status is NOT Draft`, () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Submitted } } as any);
          ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 0 } }]);

          const dialogService = TestBed.inject(MepDialogService);
          spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

          initComponent();
          component['setupToolbar']();
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          component.orderDetailsComponent.isBillingValid = true;
          component.orderDetailsComponent.isDeliveryValid = true;
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onEditingOrderLineSavedInGrid();

          // Act
          const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
          saveToolbarItem.itemClicked({});

          // Assert
          const translationKey = `${featureScopeName}.zeroQtyItems${phaseType}Dialog.`;
          expect(dialogService.customDialog).toHaveBeenCalledWith({
            title: translationKey + 'title',
            message: translationKey + 'message',
            primaryButtonText: translationKey + 'ok',
            isCloseDisabled: defaultDialogOptions.isCloseDisabled,
            dialogHeight: defaultDialogOptions.dialogHeight,
            dialogMinHeight: defaultDialogOptions.dialogMinHeight,
            dialogWidth: defaultDialogOptions.dialogWidth,
          } as MEPDialogOptions);
        });
      });

      it('should NOT display the dialog when there are zero quantity items AND status is Draft', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Draft } } as any);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 0 } }]);

        const dialogService = TestBed.inject(MepDialogService);
        spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

        initComponent();
        component['setupToolbar']();

        // Act
        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        // Assert
        expect(dialogService.customDialog).not.toHaveBeenCalled();
      });
    });

    describe('Success', () => {
      const saveSuccessSubject = new Subject<any>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSaveOrderSuccess$ = saveSuccessSubject.asObservable();
        ordersFacade.order$ = of({ status: OrderStatusEnum.Draft } as any);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
      });

      afterEach(() => {
        sessionStorage.clear();
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component['setupToolbar']();
        component.isBusy = true;
        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;

        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        // Act
        saveSuccessSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it('should show toast message', () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.success = jasmine.createSpy('success');

          mockTranslateObject(`orders.save${phaseType}Success`, `Save ${phaseType} Success`);

          initComponent();
          component['setupToolbar']();

          component.orderDetailsComponent.isBillingValid = true;
          component.orderDetailsComponent.isDeliveryValid = true;
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onEditingOrderLineSavedInGrid();
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
          saveToolbarItem.itemClicked({});

          // Act
          saveSuccessSubject.next(true);
          fixture.detectChanges();

          expect(toastService.success).toHaveBeenCalledWith(`Save ${phaseType} Success`, null, 1000);
        });

        it('should stop showing syncChangesToast', () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.success = jasmine.createSpy('success');

          mockTranslateObject(`orders.save${phaseType}Success`, `Save ${phaseType} Success`);

          initComponent();
          component['setupToolbar']();

          component.showSyncChangesToast = true;
          component.orderDetailsComponent.isBillingValid = true;
          component.orderDetailsComponent.isDeliveryValid = true;
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onEditingOrderLineSavedInGrid();
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          component.saveOrder();

          // Act
          saveSuccessSubject.next(true);
          fixture.detectChanges();

          expect(toastService.success).not.toHaveBeenCalled();
          expect(component.showSyncChangesToast).toBeFalse();
        });
      });

      it('should handle SaveOrderBtnClick', () => {
        const saveOrderSpy = spyOn(component.saveOrder$, 'next');
        initComponent();

        component.onSaveOrderBtnClick();

        expect(component.showSyncChangesToast).toBeTrue();
      });

      it('should set isOrderSaved to true when order was successfully saved', () => {
        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;

        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        saveSuccessSubject.next(true);
        fixture.detectChanges();

        expect(component.isOrderSaved).toBe(true);
      });

      it('should send order when it was successfully saved', () => {
        initComponent();
        component['setupToolbar']();
        const sendOrderSpy = spyOn(component as any, 'sendOrder');
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();
        component.onClearOrderChanges();
        const dialogFacade = TestBed.inject(MepDialogService);
        spyOn(dialogFacade, 'customDialog').and.returnValue({ afterClosed$: of(true) });
        saveSuccessSubject.next(true);

        const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
        sendToolbarItem.itemClicked({});

        fixture.detectChanges();

        expect(sendOrderSpy).toHaveBeenCalled();
      });

      it('should return true when supplierName is on database', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'loadErpRegistrations');

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.supplierWasChanged = true;
        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        const emits = [];
        component['hasErpRegistrations']('1').subscribe((result) => emits.push(result));

        actions$.next(SxuiProjectsActions.loadErpRegistrationsSuccess());
        const isDigital = emits[0];

        expect(isDigital).toBeTruthy();
      });

      it('should return false when supplierName is not on database', () => {
        const stateService = TestBed.inject(StateService);
        spyOn(stateService, 'loadErpRegistrations');

        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.supplierWasChanged = true;
        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        const emits = [];
        component['hasErpRegistrations']('1').subscribe((result) => emits.push(result));

        actions$.next(SxuiProjectsActions.loadErpRegistrationsFailure({ errorMessage: 'error-message' }));
        const isDigital = emits[0];

        expect(isDigital).toBeFalsy();
      });
    });

    describe('Failure', () => {
      const saveFailureSubject = new Subject<any>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSaveOrderFailure$ = saveFailureSubject.asObservable();
        ordersFacade.order$ = of({ status: OrderStatusEnum.Draft } as any);
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
      });

      afterEach(() => {
        sessionStorage.clear();
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component['setupToolbar']();

        component.orderDetailsComponent.isBillingValid = true;
        component.orderDetailsComponent.isDeliveryValid = true;
        component.isBusy = true;
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onEditingOrderLineSavedInGrid();

        const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
        saveToolbarItem.itemClicked({});

        // Act
        saveFailureSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it('should show toast message', () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.error = jasmine.createSpy('error');

          mockTranslateObject(`orders.save${phaseType}Failure`, `Save ${phaseType} Failure`);

          initComponent();
          component['setupToolbar']();
          component.isQuote = phaseType === PhaseTypeEnum.Quote;
          component.orderDetailsComponent.isBillingValid = true;
          component.orderDetailsComponent.isDeliveryValid = true;
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onEditingOrderLineSavedInGrid();

          const saveToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'saveButton');
          saveToolbarItem.itemClicked({});

          // Act
          saveFailureSubject.next(true);
          fixture.detectChanges();

          expect(toastService.error).toHaveBeenCalledWith(`Save ${phaseType} Failure`, null, 1000);
        });
      });
    });
  });

  describe('Send Order/Quote', () => {
    beforeEach(() => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        requiredByDate: new Date(2022, 1, 1),
        projectName: 'projectName',
        number: 'PO13',
        status: { value: OrderStatusEnum.Draft },
      } as OrderResponse);
      const stateService = TestBed.inject(StateService);
      stateService.customer$ = of(<Customer>{ accountName: 'accountName' });
    });

    describe('Button', () => {
      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it(`should configure a default custom toolbar item primary button for ${phaseType}`, () => {
          const expected = {
            ...defaultCustomButtonToolbarItem,
            id: 'sendButton',
            text: `Send ${phaseType}`,
            templateCssClass: 'theme-button-primary',
          };

          mockTranslateObject(`orders.send${phaseType}.buttonLabel`, `Send ${phaseType}`);

          initComponent();
          component['setupToolbar']();
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
          const sendButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');

          expect(sendButton).toBeDefined();
          expect(sendButton.id).toEqual(expected.id);
          expect(sendButton.text).toEqual(expected.text);
          expect(sendButton.templateCssClass).toEqual(expected.templateCssClass);
        });

        it(`should configure a default custom toolbar item primary button as confirm ${phaseType.toLowerCase} when status is Change Pending`, () => {
          const expected = {
            ...defaultCustomButtonToolbarItem,
            id: 'confirmButton',
            text: `Confirm ${phaseType}`,
            templateCssClass: 'theme-button-primary',
          };
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.order$ = of({
            id: '1',
            isDigital: true,
            status: { value: OrderStatusEnum.ChangesPending },
            phaseType: phaseType,
          } as OrderResponse);
          initComponent();

          mockTranslateObject(`orders.${phaseType}.confirmBtnLabel`, `Confirm ${phaseType}`);

          initComponent();
          component['setupToolbar']();
          component.isChangePending = true;
          const confirmButton = component.ordersToolbarItems.find((x) => x.id === 'confirmButton');

          expect(confirmButton).toBeDefined();
          expect(confirmButton.id).toEqual(expected.id);
          expect(confirmButton.text).toEqual(expected.text);
          expect(confirmButton.templateCssClass).toEqual(expected.templateCssClass);
        });
      });

      it('should configure a default custom toolbar for convertToOrder button', () => {
        const expected = {
          ...defaultCustomButtonToolbarItem,
          id: 'convertToOrderButton',
          text: 'Convert Quote to Order',
          templateCssClass: 'theme-button-primary',
        };

        mockTranslateObject('orders.convertToOrder.buttonLabel', 'Convert Quote to Order');

        initComponent();
        component['setupToolbar']();
        const convertButton = component.ordersToolbarItems.find((x) => x.id === 'convertToOrderButton');

        expect(convertButton).toBeDefined();
        expect(convertButton.id).toEqual(expected.id);
        expect(convertButton.text).toEqual(expected.text);
        expect(convertButton.templateCssClass).toEqual(expected.templateCssClass);
      });

      it('should show spinner when clicked and send is in-progress', () => {
        const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
        const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();
        ordersFacade.sendOrder = jasmine.createSpy('sendOrder');

        initComponent();
        component['setupToolbar']();
        orderLinesSubject.next(validOrderLines);
        component.isInvalid$.next(false);
        component.isEmailToSupplier$.next(true);

        component.onOrderLineEditingChanged(false);

        const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
        sendToolbarItem.itemClicked(null);
        fixture.detectChanges();

        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeTruthy();
      });

      it('should set lastModifiedDate and modifiedBy when clicked', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        const stateService = TestBed.inject(StateService);
        const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
        const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
        const sendSuccessSubject = new Subject<any>();
        ordersFacade.isSendOrderSuccess$ = sendSuccessSubject.asObservable();
        ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();
        ordersFacade.sendOrder = jasmine.createSpy('sendOrder');
        stateService.sessionToken$ = of<SessionToken>({ name: 'Trimble Tech' } as SessionToken);

        initComponent();
        component['setupToolbar']();
        orderLinesSubject.next(validOrderLines);
        component.isInvalid$.next(false);
        component.isEmailToSupplier$.next(true);

        component.onOrderLineEditingChanged(false);
        spyOn(ordersFacade, 'orderDetailsChanged');

        const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
        sendToolbarItem.itemClicked(null);
        fixture.detectChanges();
        sendSuccessSubject.next(true);

        const now = new Date();

        expect(component.order.lastModified.toTimeString()).toEqual(now.toTimeString());
        expect(component.order.modifiedBy).toEqual('Trimble Tech');
        expect(ordersFacade.orderDetailsChanged).toHaveBeenCalledTimes(1);
      });

      describe('Confirm Unsaved Changes', () => {
        var orderLinesSubject;
        var dialogFacade;
        var validOrderLines;

        beforeEach(() => {
          orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
          validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();
          ordersFacade.sendOrder = jasmine.createSpy('sendOrder');
          dialogFacade = TestBed.inject(MepDialogService);
        });
        it('should not display unsaved changes modal if no unsaved changes', () => {
          var dialogSpy = spyOn(dialogFacade, 'customDialog');

          initComponent();

          orderLinesSubject.next(validOrderLines);
          component.hasUnsavedChanges$.next(false);

          component.sendOrderFromDetailsPage();
          fixture.detectChanges();

          expect(dialogSpy).not.toHaveBeenCalled();
        });

        [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
          it(`should display unsaved changes modal if unsaved changes and send ${phaseType.toLowerCase} on true`, () => {
            var dialogSpy = spyOn(dialogFacade, 'customDialog').and.returnValue({ afterClosed$: of(true) });

            initComponent();
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

            orderLinesSubject.next(validOrderLines);
            component.hasUnsavedChanges$.next(true);

            component.sendOrderFromDetailsPage();
            fixture.detectChanges();

            expect(dialogSpy).toHaveBeenCalled();
            expect(component.isBusy).toBeTrue();
          });

          it(`should display unsaved changes modal if unsaved changes and not send ${phaseType.toLowerCase} on false`, () => {
            var dialogSpy = spyOn(dialogFacade, 'customDialog').and.returnValue({ afterClosed$: of(false) });

            initComponent();
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

            orderLinesSubject.next(validOrderLines);
            component.hasUnsavedChanges$.next(true);

            component.sendOrderFromDetailsPage();
            fixture.detectChanges();

            expect(dialogSpy).toHaveBeenCalled();
            expect(component.isBusy).toBeFalse();
          });
        });
      });

      describe('Non-Digital', () => {
        [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
          it(`should be disabled with tooltip for ${phaseType.toLowerCase} when the email to supplier option has not been checked`, () => {
            const expectedStatus = {
              isDisabled: true,
              tooltipText: `orders.send${phaseType}.disabledButtonTooltipWithoutEmailToSupplier`,
            };

            const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
            const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of({ isDigital: false } as any);
            ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();

            initComponent();
            component['setupToolbar']();
            orderLinesSubject.next(validOrderLines);
            component.isInvalid$.next(false);
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

            // Act
            component.isEmailToSupplier$.next(false);

            const sendButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');

            let actualDisabled;
            let actualTooltip;
            sendButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            sendButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });

          it(`should be enabled with tooltip for ${phaseType.toLowerCase} when the email to supplier option has been checked`, () => {
            const expectedStatus = {
              isDisabled: false,
              tooltipText: `orders.send${phaseType}.enabledButtonTooltip`,
            };

            const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
            const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of({ isDigital: false } as any);
            ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();

            initComponent();
            component['setupToolbar']();
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
            orderLinesSubject.next(validOrderLines);
            component.isInvalid$.next(false);
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

            // Act
            component.isEmailToSupplier$.next(true);

            const sendButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');

            let actualDisabled;
            let actualTooltip;
            sendButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            sendButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });
        });

        //describe('Refresh Status Button', () => {
        //it('should not be visible when order is not digital and status is not submitted', () => {
        //  const ordersFacade = TestBed.inject(OrdersFacade);
        //  ordersFacade.order$ = of({
        //    id: '1',
        //    isDigital: false,
        //    status: { value: OrderStatusEnum.Draft },
        //  } as OrderResponse);
        //  initComponent();

        //  let emit: boolean;
        //  const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'refreshStatusButton');
        //  resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        //  expect(emit).toBeTruthy();
        //});

        //it('should be visible when order is digital and status is submitted', () => {
        //  const ordersFacade = TestBed.inject(OrdersFacade);
        //  ordersFacade.order$ = of({
        //    id: '1',
        //    isDigital: true,
        //    status: { value: OrderStatusEnum.Submitted },
        //  } as OrderResponse);
        //  initComponent();

        //  let emit: boolean;
        //  const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'refreshStatusButton');
        //  resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        //  expect(emit).toBeFalsy();
        //});
        //});

        describe('Confirm Order/Quote Button', () => {
          it('should not be visible when order/quote is not digital and status is not changes pending', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of({
              id: '1',
              isDigital: false,
              status: { value: OrderStatusEnum.ChangesPending },
            } as OrderResponse);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'confirmButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });
        });

        [
          { order: { isDigital: false, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
          { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
          { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
        ].forEach((testData) => {
          it(`should be visible send order/quote if the order/quote has ${testData.order.status} status`, () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of(testData.order);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeFalsy();
          });
        });

        [
          { order: { isDigital: false, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
          { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
          { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
        ].forEach((testData) => {
          it(`should be visible save button if the order/quote has ${testData.order.status} status`, () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of(testData.order);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'saveButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeFalsy();
          });
        });
      });

      describe('Digital', () => {
        [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
          it('should be enabled with tooltip', () => {
            const expectedStatus = {
              isDisabled: false,
              tooltipText: `orders.send${phaseType}.enabledButtonTooltip`,
            };

            const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
            const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of({ isDigital: true } as any);
            ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();

            initComponent();
            component['setupToolbar']();
            component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

            orderLinesSubject.next(validOrderLines);
            component.isInvalid$.next(false);
            const sendButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');

            let actualDisabled;
            let actualTooltip;
            sendButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            sendButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });
        });

        [
          { order: { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
          { order: { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
          { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
        ].forEach((testData) => {
          it(`should not visible send order/quote if the order/quote has ${testData.order.status} status`, () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of(testData.order);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'sendButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });
        });

        [
          { order: { isDigital: true, status: { value: OrderStatusEnum.Resubmitted } } as OrderResponse },
          { order: { isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
          { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
        ].forEach((testData) => {
          it(`should not visible save button if the order/quote has ${testData.order.status} status`, () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of(testData.order);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'saveButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });
        });

        describe('Confirm Order/Quote Button', () => {
          [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
            it(`should be disabled with tooltip for ${phaseType.toLowerCase} when changes pending status and there is at least an order line with resolution changes pending`, () => {
              const expectedStatus = {
                isDisabled: true,
                tooltipText: `orders.send${phaseType}.disabledButtonTooltipConfirmOrder`,
              };

              const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
              const validOrderLines = <any>[{ requestPricing: { quantity: 10 } }];
              const ordersFacade = TestBed.inject(OrdersFacade);
              ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.Draft } } as any);
              ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();
              ordersFacade.orderLines$ = of(mockOrderLineResponse);

              initComponent();

              orderLinesSubject.next(validOrderLines);
              component.isInvalid$.next(false);
              component.isChangePending = true;
              component.isChangesPendingButtonsEnabled$ = of(true);
              component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
              const result = component.calculateConfirmButtonStatus(true, true);

              expect(result.isDisabled).toEqual(expectedStatus.isDisabled);
              expect(result.tooltipText).toEqual(expectedStatus.tooltipText);
            });

            it(`should be enabled with tooltip for ${phaseType.toLowerCase} when changes pending status and there is no order line with resolution changes pending`, () => {
              const expectedStatus = {
                isDisabled: false,
                tooltipText: `orders.send${phaseType}.confirmBtnLabel`,
              };

              const orderLinesSubject = new ReplaySubject<OrderLineResponse[]>(1);
              const validOrderLines = <any>[
                { requestPricing: { quantity: 10 }, responsePricing: { unitPrice: 1, quantity: 10, uomQuantity: 1 } },
              ];
              const ordersFacade = TestBed.inject(OrdersFacade);
              ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.Draft } } as any);
              ordersFacade.activeOrderLines$ = orderLinesSubject.asObservable();
              ordersFacade.orderLines$ = of(mockOrderLineResponse);

              initComponent();
              component['setupToolbar']();

              orderLinesSubject.next(validOrderLines);
              component.isInvalid$.next(false);
              component.isChangePending = true;
              component.isChangesPendingButtonsEnabled$ = of(false);
              component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;
              const confirmButton = component.ordersToolbarItems.find((x) => x.id === 'confirmButton');

              let actualDisabled;
              let actualTooltip;
              confirmButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
              confirmButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

              expect(actualDisabled).toEqual(expectedStatus.isDisabled);
              expect(actualTooltip).toEqual(expectedStatus.tooltipText);
            });
          });

          it('should be not visible confirm order/quote if the order/quote has resubmitted status', () => {
            const ordersFacade = TestBed.inject(OrdersFacade);
            ordersFacade.order$ = of({
              id: '1',
              isDigital: true,
              status: { value: OrderStatusEnum.Resubmitted },
            } as OrderResponse);
            initComponent();
            component['setupToolbar']();

            let emit: boolean;
            const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'confirmButton');
            resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });

          [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
            it(`should dispatch confirm ${phaseType.toLowerCase} success action if you click confirm ${phaseType.toLowerCase} button`, () => {
              const ordersFacade = TestBed.inject(OrdersFacade);
              ordersFacade.order$ = of({
                id: '1',
                isDigital: true,
                status: { value: OrderStatusEnum.ChangesPending },
              } as OrderResponse);
              const toastService = TestBed.inject(MepToastService);
              toastService.success = jasmine.createSpy('success');

              mockTranslateObject(`orders.send${phaseType}confirmSuccess`, `Confrim ${phaseType} Success`);

              spyOn(ordersFacade, 'confirmOrderSuccess');
              initComponent();
              component['setupToolbar']();
              component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

              const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'confirmButton');
              resetStatusButton.itemClicked({});

              expect(ordersFacade.confirmOrderSuccess).toHaveBeenCalled();
              expect(toastService.success).toHaveBeenCalledWith(`Confrim ${phaseType} Success`);
            });
          });
        });

        describe('Convert Quote to Order', () => {
          let dialogConfirmation: Subject<boolean>;
          let dialogService: MepDialogService;
          let ordersFacade: OrdersFacade;
          let toastService: MepToastService;
          let isDeleteOrderLineSuccess: Subject<any>;
          let isDeleteOrderLineFailure: Subject<any>;
          let isSaveOrderSuccess: Subject<any>;
          let isSaveOrderFailure: Subject<any>;
          let convertToOrderButton: MEPToolbarItem;
          let translocoService: TranslocoService;

          beforeEach(() => {
            translocoService = TestBed.inject(TranslocoService);
            spyOn(translocoService, 'translateObject');

            isDeleteOrderLineSuccess = new Subject();
            isDeleteOrderLineFailure = new Subject();
            isSaveOrderSuccess = new Subject();
            isSaveOrderFailure = new Subject();

            toastService = TestBed.inject(MepToastService);
            spyOn(toastService, 'error');
            spyOn(toastService, 'success');

            ordersFacade = TestBed.inject(OrdersFacade);
            spyOn(ordersFacade, 'deleteOrderLine');
            spyOn(ordersFacade, 'saveOrder');
            spyOn(ordersFacade, 'orderDetailsChanged');

            ordersFacade.isDeleteOrderLineSuccess$ = isDeleteOrderLineSuccess.asObservable();
            ordersFacade.isDeleteOrderLineFailure$ = isDeleteOrderLineFailure.asObservable();
            ordersFacade.isSaveOrderSuccess$ = isSaveOrderSuccess.asObservable();
            ordersFacade.isSaveOrderFailure$ = isSaveOrderFailure.asObservable();

            dialogConfirmation = new Subject<boolean>();
            dialogService = TestBed.inject(MepDialogService);
            spyOn(dialogService, 'customDialog').and.returnValue({
              afterClosed$: dialogConfirmation.asObservable(),
            });

            ordersFacade.order$ = of(mockOrder);
            ordersFacade.orderLines$ = of(mockOrderLinesResponse);

            initComponent();
            component['setupToolbar']();
            convertToOrderButton = component.ordersToolbarItems.find((x) => x.id === 'convertToOrderButton');
          });

          it('should not be visible when phase type order', () => {
            mockOrder.phaseType = PhaseTypeEnum.Order;
            ordersFacade.order$ = of(mockOrder);

            let emit: boolean;
            convertToOrderButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });

          it('should not be visible when order is not digital', () => {
            mockOrder.isDigital = false;
            ordersFacade.order$ = of(mockOrder);

            let emit: boolean;
            convertToOrderButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

            expect(emit).toBeTruthy();
          });

          [
            OrderStatusEnum.Declined,
            OrderStatusEnum.Draft,
            OrderStatusEnum.Ordered,
            OrderStatusEnum.Resubmitted,
            OrderStatusEnum.Submitted,
          ].forEach((status) => {
            it('should not be visible when status of order is not changes pending', () => {
              mockOrder.status = { value: status };
              ordersFacade.order$ = of(mockOrder);

              let emit: boolean;
              convertToOrderButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

              expect(emit).toBeTruthy();
            });
          });

          it('should display confirmation dialog', () => {
            const translationKey = 'orders.convertToOrderDialog';

            dialogConfirmation.next(true);
            convertToOrderButton.itemClicked({});

            expect(dialogService.customDialog).toHaveBeenCalledWith({
              title: translationKey + '.title',
              message: translationKey + '.message',
              primaryButtonText: translationKey + '.continue',
              secondaryButtonText: translationKey + '.cancel',
              isCloseDisabled: defaultDialogOptions.isCloseDisabled,
              dialogHeight: defaultDialogOptions.dialogHeight,
              dialogMinHeight: defaultDialogOptions.dialogMinHeight,
              dialogWidth: '307px',
            } as MEPDialogOptions);
          });

          it('should be enabled with tooltip when for all items were setup a resolution', () => {
            const expectedStatus = {
              isDisabled: false,
              tooltipText: 'orders.convertToOrder.buttonLabel',
            };

            let actualDisabled;
            let actualTooltip;
            convertToOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            convertToOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });

          it('should be disabled with tooltip when all items has the declined resolutions', () => {
            const expectedStatus = {
              isDisabled: true,
              tooltipText: 'orders.convertToOrder.allDeclinedTooltip',
            };

            mockOrderLinesResponse.items[0].resolution = ResolutionEnum.Declined;
            mockOrderLinesResponse.items[1].resolution = ResolutionEnum.Declined;
            ordersFacade.orderLines$ = of(mockOrderLinesResponse);

            let actualDisabled;
            let actualTooltip;
            convertToOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            convertToOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });

          it('should be disabled with tooltip when all items has the noAction resolutions', () => {
            const expectedStatus = {
              isDisabled: true,
              tooltipText: 'orders.convertToOrder.noResolutionTooltip',
            };

            mockOrderLinesResponse.items[0].resolution = ResolutionEnum.NoAction;
            mockOrderLinesResponse.items[1].resolution = ResolutionEnum.NoAction;
            ordersFacade.orderLines$ = of(mockOrderLinesResponse);

            let actualDisabled;
            let actualTooltip;
            convertToOrderButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
            convertToOrderButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

            expect(actualDisabled).toEqual(expectedStatus.isDisabled);
            expect(actualTooltip).toEqual(expectedStatus.tooltipText);
          });

          it('should disaply an error message when the orderLine was not successfully deleted', () => {
            mockTranslateObject('orders.orderItems.deleteQuoteFailure', 'Failed to delete the order line');

            convertToOrderButton.itemClicked({});

            dialogConfirmation.next(true);
            isDeleteOrderLineFailure.next(true);

            expect(ordersFacade.deleteOrderLine).toHaveBeenCalled();
            expect(toastService.error).toHaveBeenCalledWith('Failed to delete the order line');
          });

          it('should convert the quote to order and to delete items which have declined resolution', () => {
            convertToOrderButton.itemClicked({});

            dialogConfirmation.next(true);
            isDeleteOrderLineSuccess.next(true);
            isSaveOrderSuccess.next(true);

            expect(ordersFacade.deleteOrderLine).toHaveBeenCalled();
            expect(ordersFacade.saveOrder).toHaveBeenCalled();
            expect(toastService.success).toHaveBeenCalled();
          });

          it('should convert the quote to order and to don`t delete any items', () => {
            mockOrderLinesResponse.items[0].resolution = ResolutionEnum.NoAction;
            mockOrderLinesResponse.items[1].resolution = ResolutionEnum.NoAction;

            ordersFacade.orderLines$ = of(mockOrderLinesResponse);
            convertToOrderButton.itemClicked({});

            dialogConfirmation.next(true);
            isSaveOrderSuccess.next(true);

            expect(ordersFacade.deleteOrderLine).not.toHaveBeenCalled();
            expect(ordersFacade.saveOrder).toHaveBeenCalled();
            expect(toastService.success).toHaveBeenCalled();
          });

          it('should not convert the quote to order when update operation failed', () => {
            mockOrderLinesResponse.items[0].resolution = ResolutionEnum.NoAction;
            mockOrderLinesResponse.items[1].resolution = ResolutionEnum.NoAction;

            ordersFacade.orderLines$ = of(mockOrderLinesResponse);
            convertToOrderButton.itemClicked({});

            dialogConfirmation.next(true);
            isSaveOrderFailure.next(true);

            expect(ordersFacade.deleteOrderLine).not.toHaveBeenCalled();
            expect(ordersFacade.saveOrder).toHaveBeenCalled();
            expect(toastService.error).toHaveBeenCalled();
          });
        });

        //describe('Refresh Status', () => {
        //it('should be visible if the order has submitted status', () => {
        //  const ordersFacade = TestBed.inject(OrdersFacade);
        //  ordersFacade.order$ = of({
        //    id: '1',
        //    isDigital: true,
        //    status: { value: OrderStatusEnum.Submitted },
        //  } as OrderResponse);
        //  initComponent();

        //  let emit: boolean;
        //  const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'refreshStatusButton');
        //  resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        //  expect(emit).toBeFalsy();
        //});

        //[
        //  { orderStatus: OrderStatusEnum.Declined },
        //  { orderStatus: OrderStatusEnum.Draft },
        //  { orderStatus: OrderStatusEnum.Ordered },
        //  { orderStatus: OrderStatusEnum.ChangesPending },
        //].forEach(({ orderStatus }) => {
        //it('should not be visible if the order has not submitted status', () => {
        //  const ordersFacade = TestBed.inject(OrdersFacade);
        //  ordersFacade.order$ = of({ id: '1', isDigital: true, status: { value: orderStatus } } as OrderResponse);
        //  initComponent();

        //  let emit: boolean;
        //  const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'refreshStatusButton');
        //  resetStatusButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        //  expect(emit).toBeTruthy();
        //});
        //});

        //it('should dispatch refresh status action if you click refresh status icon', () => {
        //  const ordersFacade = TestBed.inject(OrdersFacade);
        //  ordersFacade.order$ = of({
        //    id: '1',
        //    isDigital: true,
        //    status: { value: OrderStatusEnum.Submitted },
        //  } as OrderResponse);
        //  spyOn(ordersFacade, 'refreshStatus');
        //  initComponent();

        //  const resetStatusButton = component.ordersToolbarItems.find((x) => x.id === 'refreshStatusButton');
        //  resetStatusButton.itemClicked({});

        //  expect(ordersFacade.refreshStatus).toHaveBeenCalled();
        //});
        //});
      });

      describe('Click', () => {
        it('should validate the order/quote details before sending', () => {
          initComponent();
          component['setupToolbar']();
          component.isInvalid$ = new BehaviorSubject<boolean>(false);
          spyOn(component.orderDetailsComponent, 'submit');

          // Act
          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked(null);

          // Assert
          expect(component.orderDetailsComponent.submit).toHaveBeenCalled();
        });

        it('should send the order/quote when the order details are valid', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
          spyOn(ordersFacade, 'sendOrder');
          initComponent();
          component['setupToolbar']();

          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(false);

          spyOn(component.orderDetailsComponent, 'submit');

          // Act
          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked(null);

          expect(ordersFacade.sendOrder).toHaveBeenCalled();
        });

        it('should NOT send the order/quote when the order details are invalid', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
          spyOn(ordersFacade, 'sendOrder');
          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: false });
          component.onOrderLineEditingChanged(false);

          // Act
          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked(null);

          expect(ordersFacade.sendOrder).not.toHaveBeenCalled();
        });

        it('should NOT send the order/quote when the order lines are being edited', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
          spyOn(ordersFacade, 'sendOrder');
          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(true);

          // Act
          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked(null);

          expect(ordersFacade.sendOrder).not.toHaveBeenCalled();
        });

        it('should display a warning dialog when there are zero quantity items and NOT send the order/quote', () => {
          const ordersFacade = TestBed.inject(OrdersFacade);
          ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 0 } }]);
          spyOn(ordersFacade, 'sendOrder');

          const dialogService = TestBed.inject(MepDialogService);
          spyOn(dialogService, 'customDialog');
          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(false);

          // Act
          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked(null);

          expect(dialogService.customDialog).toHaveBeenCalled();
          expect(ordersFacade.sendOrder).not.toHaveBeenCalled();
        });
      });
    });

    describe('Success', () => {
      const sendSuccessSubject = new Subject<any>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSendOrderSuccess$ = sendSuccessSubject.asObservable();
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component['setupToolbar']();
        component.isBusy = true;
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onOrderLineEditingChanged(false);

        const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
        sendToolbarItem.itemClicked({});

        // Act
        sendSuccessSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it(`should show toast message when click on send ${phaseType.toLowerCase}`, () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.success = jasmine.createSpy('success');

          mockTranslateObject(`orders.send${phaseType}Success`, `Send ${phaseType} Success`);

          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(false);
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked({});

          // Act
          sendSuccessSubject.next(true);
          fixture.detectChanges();

          expect(toastService.success).toHaveBeenCalledWith(
            `Send ${phaseType} Success`,
            `send${phaseType}ToastSuccess`
          );
        });

        it(`should show toast message when click on confirm ${phaseType.toLowerCase}`, () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.success = jasmine.createSpy('success');

          mockTranslateObject(`orders.confirm${phaseType}Success`, `${phaseType} successfully confirmed`);

          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(false);
          component.isChangePending = true;
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked({});

          // Act
          sendSuccessSubject.next(true);
          fixture.detectChanges();

          expect(toastService.success).toHaveBeenCalledWith(
            `${phaseType} successfully confirmed`,
            `send${phaseType}ToastSuccess`
          );
        });
      });
    });

    describe('Failure', () => {
      const sendFailureSubject = new Subject<any>();

      beforeEach(() => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.isSendOrderFailure$ = sendFailureSubject.asObservable();
        ordersFacade.activeOrderLines$ = of(<any>[{ requestPricing: { quantity: 10 } }]);
      });

      it('should stop the busy spinner', () => {
        initComponent();
        component['setupToolbar']();
        component.isBusy = true;
        fixture.detectChanges();

        component.onOrderDetailsValidationChanged({ isValid: true });
        component.onOrderLineEditingChanged(false);

        const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
        sendToolbarItem.itemClicked({});

        // Act
        sendFailureSubject.next(true);
        fixture.detectChanges();

        // Assert
        const busySpinner = getMepSpinnerDirective();
        expect(busySpinner.mepSpinner).toBeFalsy();
      });

      [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
        it(`should show toast message when click on send ${phaseType.toLowerCase}`, () => {
          const toastService = TestBed.inject(MepToastService);
          toastService.error = jasmine.createSpy('error');

          mockTranslateObject(`orders.send${phaseType}Failure`, `Send ${phaseType} Failure`);

          initComponent();
          component['setupToolbar']();
          component.onOrderDetailsValidationChanged({ isValid: true });
          component.onOrderLineEditingChanged(false);
          component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

          const sendToolbarItem = component.ordersToolbarItems.find((x) => x.id == 'sendButton');
          sendToolbarItem.itemClicked({});

          // Act
          sendFailureSubject.next(true);
          fixture.detectChanges();

          expect(toastService.error).toHaveBeenCalledWith(`Send ${phaseType} Failure`, `send${phaseType}ToastError`);
        });
      });
    });
  });

  describe('Apply Changes to Bom Button', () => {
    it('should not be visible when phase type order', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        isDigital: true,
        status: { value: OrderStatusEnum.ChangesPending },
        phaseType: PhaseTypeEnum.Order,
      } as OrderResponse);
      initComponent();
      component['setupToolbar']();

      let emit: boolean;
      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

      expect(emit).toBeTruthy();
    });

    it('should be enabled with tooltip when changes pending status', () => {
      const expectedStatus = {
        isDisabled: false,
        tooltipText: 'orders.applyChanges.applyChangesBtnLabel',
      };

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);

      mockOrderLinesResponse.items[0].resolution = ResolutionEnum.Accepted;
      mockOrderLinesResponse.items[1].resolution = ResolutionEnum.Accepted;
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);

      initComponent();
      component['setupToolbar']();

      component.isInvalid$.next(false);
      component.isChangePending = true;
      component.isChangesPendingButtonsEnabled$ = of(false);

      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');

      let actualDisabled;
      let actualTooltip;
      applyChangesButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
      applyChangesButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

      expect(actualDisabled).toEqual(expectedStatus.isDisabled);
      expect(actualTooltip).toEqual(expectedStatus.tooltipText);
    });

    it('should be disabled with tooltip when no resolution is selected', () => {
      const expectedStatus = {
        isDisabled: true,
        tooltipText: 'orders.applyChanges.disabledButtonTooltipApplyChanges',
      };

      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);
      mockOrderLinesResponse.items[1].resolution = ResolutionEnum.NoAction;
      mockOrderLinesResponse.items[0] = {
        ...mockOrderLinesResponse.items[0],
        resolution: ResolutionEnum.NoAction,
        responsePricing: {
          ...mockOrderLinesResponse.items[0].responsePricing,
          totalPrice: 11,
        },
      };
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);

      initComponent();
      component['setupToolbar']();

      component.isInvalid$.next(false);
      component.isChangePending = true;
      component.isChangesPendingButtonsEnabled$ = of(false);

      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');

      let actualDisabled;
      let actualTooltip;
      applyChangesButton.disableItem$.subscribe((disabled) => (actualDisabled = disabled));
      applyChangesButton.tooltipText$.subscribe((tooltipText) => (actualTooltip = tooltipText));

      expect(actualDisabled).toEqual(expectedStatus.isDisabled);
      expect(actualTooltip).toEqual(expectedStatus.tooltipText);
    });

    it('should be not visible if quote has changes pending status and is not digital', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        isDigital: false,
        status: { value: OrderStatusEnum.ChangesPending },
        phaseType: PhaseTypeEnum.Quote,
      } as OrderResponse);

      initComponent();
      component['setupToolbar']();

      let emit: boolean;
      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

      expect(emit).toBeTruthy();
    });

    it('should be visible if quote has changes pending status and is digital', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        isDigital: true,
        status: { value: OrderStatusEnum.ChangesPending },
        phaseType: PhaseTypeEnum.Quote,
      } as OrderResponse);

      initComponent();
      component['setupToolbar']();

      let emit: boolean;
      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

      expect(emit).toBeFalsy();
    });

    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
    ].forEach((testData) => {
      it('should be not visible if order has status not changes pending and is digital', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order as OrderResponse);

        initComponent();
        component['setupToolbar']();

        let emit: boolean;
        const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
        applyChangesButton.hideItem$.subscribe((isHidden) => (emit = isHidden));

        expect(emit).toBeTruthy();
      });
    });

    it('should dispatch success action if you click button and no resolution is accepted', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        id: '1',
        bomId: '1',
        isDigital: true,
        status: { value: OrderStatusEnum.ChangesPending },
      } as OrderResponse);
      mockOrderLinesResponse.items[0].resolution = ResolutionEnum.Declined;
      mockOrderLinesResponse.items[1].resolution = ResolutionEnum.Declined;
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);

      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      mockTranslateObject('orders.applyChanges.applyChangesSuccess', 'Changes successfully applied');
      initComponent();
      component['setupToolbar']();

      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.itemClicked({});

      expect(toastService.success).toHaveBeenCalledWith('Changes successfully applied', null, 1000);
      expect(router.navigate).toHaveBeenCalledWith([`/bom/1`]);
    });

    it('should dispatch success action if you click the button', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        id: '1',
        bomId: '1',
        isDigital: true,
        status: { value: OrderStatusEnum.ChangesPending },
      } as OrderResponse);
      mockOrderLinesResponse.items[0].resolution = ResolutionEnum.Accepted;
      mockOrderLinesResponse.items[1].resolution = ResolutionEnum.Accepted;
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);

      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'updateBomLine').and.callThrough();

      mockTranslateObject('orders.applyChanges.applyChangesSuccess', 'Changes successfully applied');
      initComponent();
      component['setupToolbar']();

      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.itemClicked({});

      isUpdatedBomLineSuccessSubject.next(true);
      isUpdatedBomLineFailureSubject.next(false);

      fixture.detectChanges();

      expect(stateService.updateBomLine).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('Changes successfully applied', null, 1000);
      expect(router.navigate).toHaveBeenCalledWith([`/bom/1`]);
    });

    it('should dispatch failure action if you click button', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({
        id: '1',
        bomId: '1',
        isDigital: true,
        status: { value: OrderStatusEnum.ChangesPending },
      } as OrderResponse);
      const toastService = TestBed.inject(MepToastService);
      toastService.error = jasmine.createSpy('error');
      mockOrderLinesResponse.items[0].resolution = ResolutionEnum.Accepted;
      mockOrderLinesResponse.items[1].resolution = ResolutionEnum.Accepted;
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);

      mockTranslateObject(
        'orders.applyChanges.applyChangesFailure',
        'Failed to apply pricing updates, please try again'
      );
      initComponent();
      component['setupToolbar']();

      const applyChangesButton = component.ordersToolbarItems.find((x) => x.id === 'applyChangesButton');
      applyChangesButton.itemClicked({});

      isUpdatedBomLineFailureSubject.next(true);

      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('Failed to apply pricing updates, please try again', null, 1000);
    });
  });

  describe('Busy Spinner', () => {
    it('should show busy spinner on navigating to orders page', () => {
      initComponent();
      component.order = mockOrder;
      component.isSubmitted = false;
      fixture.detectChanges();

      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeTruthy();
    });

    it('should show busy spinner while loading orders', () => {
      const isLoadOrderSubject = new Subject<any>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({} as any);
      ordersFacade.isLoadOrder$ = isLoadOrderSubject.asObservable();

      initComponent();
      component.isBusy = false;
      fixture.detectChanges();

      // Act
      isLoadOrderSubject.next({});
      fixture.detectChanges();

      // Assert
      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeTruthy();
    });

    it('should stop busy spinner after order details have been received', () => {
      const orderSubject = new Subject<any>();
      const ordersFacade = TestBed.inject(OrdersFacade);
      let mockOrder = <OrderResponse>{ id: '1', status: { value: OrderStatusEnum.Draft } };
      ordersFacade.order$ = of(mockOrder);

      initComponent();

      // Act
      orderSubject.next({} as any);
      fixture.detectChanges();

      // Assert
      const busySpinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);
      expect(busySpinner.mepSpinner).toBeFalsy();
    });
  });

  describe('Breadcrumbs', () => {
    [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
      it('should setup breadcrumbs with current page name', () => {
        const pageName = phaseType === PhaseTypeEnum.Quote ? 'quoting' : 'ordering';
        mockTranslateObject(`orders.${pageName}`, pageName);
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of({
          id: '1',
          status: { value: OrderStatusEnum.Draft },
          phaseType: phaseType,
        } as OrderResponse);
        ordersFacade.ordersBreadcrumbs$ = of([
          {
            path: '/orders',
            name: 'orders',
          },
        ]);

        sessionStorage.setItem('displayBreadCrumbs', JSON.stringify(true));

        initComponent();

        const breadCrumbComponent = fixture.debugElement
          .query(By.directive(MepBreadcrumbComponent))
          .injector.get(MepBreadcrumbComponent);

        expect(breadCrumbComponent.breadcrumbList).toEqual([
          {
            path: '/orders',
            name: 'orders',
          },
          {
            id: pageName,
            path: null,
            name: pageName,
          },
        ]);
      });
    });
  });

  describe('CanDeactivate', () => {
    it('should select another order if no save changes happened on the current order', () => {
      initComponent();

      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'orderSelected');

      component.onOrderSelected('1');

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });

    [PhaseTypeEnum.Order, PhaseTypeEnum.Quote].forEach((phaseType) => {
      it(`should show unsaved ${phaseType.toLowerCase} changes dialog on another ${phaseType.toLowerCase} selection while current ${phaseType.toLowerCase} has changes`, () => {
        const dialogService = TestBed.inject(MepDialogService);
        spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

        initComponent();
        component.order = mockOrder;
        component.isSubmitted = false;
        fixture.detectChanges();

        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderDetailsComponent))
          .injector.get(OrderDetailsComponent);
        orderDetailsComponent.detailsChanged.emit();
        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.unsaved${phaseType}ChangesWarningDialog.`;
        expect(dialogService.customDialog).toHaveBeenCalledWith({
          title: translationKey + 'title',
          message: translationKey + 'message',
          primaryButtonText: translationKey + 'continue',
          secondaryButtonText: translationKey + 'cancel',
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: defaultDialogOptions.dialogWidth,
        } as MEPDialogOptions);
      });

      it('should show unsaved changes dialog on another order/quote selection while current order items have changes due to item edit', () => {
        const dialogService = TestBed.inject(MepDialogService);
        spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(false) });

        initComponent();
        component.order = mockOrder;
        component.isSubmitted = false;
        fixture.detectChanges();

        component.isQuote = phaseType === PhaseTypeEnum.Quote ? true : false;

        const orderDetailsComponent = fixture.debugElement
          .query(By.directive(OrderItemsComponent))
          .injector.get(OrderItemsComponent);
        orderDetailsComponent.orderLineChanged.emit();

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.unsaved${phaseType}ChangesWarningDialog.`;
        expect(dialogService.customDialog).toHaveBeenCalledWith({
          title: translationKey + 'title',
          message: translationKey + 'message',
          primaryButtonText: translationKey + 'continue',
          secondaryButtonText: translationKey + 'cancel',
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: defaultDialogOptions.dialogWidth,
        } as MEPDialogOptions);
      });
    });

    it('should select another order if you click continue to discard changes happened on the current order', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'orderSelected');
      const dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(true) });

      initComponent();
      component.order = mockOrder;
      component.isSubmitted = false;
      fixture.detectChanges();

      const orderDetailsComponent = fixture.debugElement
        .query(By.directive(OrderDetailsComponent))
        .injector.get(OrderDetailsComponent);
      orderDetailsComponent.detailsChanged.emit();

      component.onOrderSelected('1');

      expect(ordersFacade.orderSelected).toHaveBeenCalledWith('1');
    });

    [true, false].forEach((afterClosed) => {
      it('should show unsaved changes dialog for submitted order', () => {
        const dialogService = TestBed.inject(MepDialogService);
        spyOn(dialogService, 'customDialog').and.returnValue({ afterClosed$: of(afterClosed) });

        initComponent();
        component.order = mockOrder;
        component.isSubmitted = true;
        fixture.detectChanges();

        const orderDetailsCardComponent = fixture.debugElement
          .query(By.directive(OrderDetailsCardComponent))
          .injector.get(OrderDetailsCardComponent);
        orderDetailsCardComponent.detailsChanged.emit();

        component.onOrderSelected('1');

        const translationKey = `${featureScopeName}.savedChangesPendingDialog.`;
        expect(dialogService.customDialog).toHaveBeenCalledWith({
          title: translationKey + 'title',
          message: translationKey + 'message',
          primaryButtonText: translationKey + 'continue',
          secondaryButtonText: translationKey + 'cancel',
          isCloseDisabled: defaultDialogOptions.isCloseDisabled,
          dialogHeight: defaultDialogOptions.dialogHeight,
          dialogMinHeight: defaultDialogOptions.dialogMinHeight,
          dialogWidth: defaultDialogOptions.dialogWidth,
        } as MEPDialogOptions);
      });
    });

    it('should saveSubmittedOrder when the user confirmed unsaved changes dialog', () => {
      initComponent();
      component.order = mockOrder;
      component.isSubmitted = true;
      const ordersFacade = TestBed.inject(OrdersFacade);
      const toastService = TestBed.inject(MepToastService);
      const toastServiceSpy = (toastService.success = jasmine.createSpy('success'));
      const saveSuccessSubject = new Subject<any>();
      spyOn(ordersFacade, 'saveOrder');
      ordersFacade.isSaveOrderSuccess$ = saveSuccessSubject.asObservable();

      component.saveSubmittedOrder();
      saveSuccessSubject.next(true);
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
      expect(component.isOrderSaved).toBe(true);
      expect(toastServiceSpy).toHaveBeenCalledWith('orders.saveOrderSuccess', null, 1000);
    });

    it('should show saveOrderFailure message when the user confirmed unsaved changes dialog and the error occurred', () => {
      initComponent();
      component.order = mockOrder;
      component.isSubmitted = true;
      const ordersFacade = TestBed.inject(OrdersFacade);
      const toastService = TestBed.inject(MepToastService);
      const toastServiceSpy = (toastService.error = jasmine.createSpy('error'));
      const isSaveOrderFailureSubject = new Subject<any>();
      spyOn(ordersFacade, 'saveOrder');
      ordersFacade.isSaveOrderFailure$ = isSaveOrderFailureSubject.asObservable();

      component.saveSubmittedOrder();
      isSaveOrderFailureSubject.next(true);
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
      expect(toastServiceSpy).toHaveBeenCalledWith('orders.saveOrderFailure', null, 1000);
    });
  });

  describe('onItemSelected', () => {
    it('should change breadcrumbs when a link from breadcrumbs is pressed', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'ordersBreadcrumbsChanged');
      initComponent();
      component.hasUnsavedChanges$.next(false);

      fixture.componentInstance.onItemSelected(2);

      expect(ordersFacade.ordersBreadcrumbsChanged).toHaveBeenCalled();
    });

    it('should not change the breadcrumbs list when there are unsaved changes', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      spyOn(ordersFacade, 'ordersBreadcrumbsChanged');
      initComponent();
      component.hasUnsavedChanges$.next(true);

      fixture.componentInstance.onItemSelected(2);

      expect(ordersFacade.ordersBreadcrumbsChanged).toHaveBeenCalledTimes(0);
    });
  });

  describe('checkStatus', () => {
    it('should set isOrdered to true when order status is "Ordered"', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Ordered } } as any);

      initComponent();

      expect(component.isOrdered).toBeTruthy();
    });

    it('should set isOrdered to false when order status is not "Ordered"', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Submitted } } as any);

      initComponent();

      expect(component.isOrdered).toBeFalsy();
    });

    it('should set isChangePending to true when order status is "ChangesPending"', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ status: { value: OrderStatusEnum.ChangesPending } } as any);

      initComponent();

      expect(component.isChangePending).toBeTruthy();
    });

    it('should set isChangePending to false when order status is not "ChangesPending"', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ status: { value: OrderStatusEnum.Submitted } } as any);

      initComponent();

      expect(component.isChangePending).toBeFalsy();
    });
  });

  describe('SyncOrderValidation', () => {
    it('should call the syncOrder function from OrderDetail component', () => {
      const fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      component.order = mockOrder;
      component.isSubmitted = false;
      fixture.detectChanges();

      const orderItemsComponent = fixture.debugElement
        .query(By.directive(OrderItemsComponent))
        .injector.get(OrderItemsComponent);

      component.orderItemsComponent = orderItemsComponent;

      const result = spyOn(component.orderItemsComponent, 'syncOrder');
      component.onSyncOrderValidationChanged(true);

      expect(result).toHaveBeenCalled();
    });

    it('should call the syncOrder function from OrderItemsCardComponent component when isSubmitted=true', () => {
      const fixture = TestBed.createComponent(OrdersComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
      component.isSubmitted = true;
      fixture.detectChanges();

      const orderItemsCardComponent = fixture.debugElement
        .query(By.directive(OrderItemsCardComponent))
        .injector.get(OrderItemsCardComponent);

      component.orderItemsCardComponent = orderItemsCardComponent;

      const result = spyOn(component.orderItemsCardComponent, 'syncOrder');
      component.onSyncOrderValidationChanged(true);

      expect(result).toHaveBeenCalled();
    });

    it('should call submitSyncRequest on SynOrderButton clicked when isSubmitted=true', () => {
      const fixture = TestBed.createComponent(OrdersComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
      component.isSubmitted = true;
      fixture.detectChanges();

      const orderDetailsCardComponent = fixture.debugElement
        .query(By.directive(OrderDetailsCardComponent))
        .injector.get(OrderDetailsCardComponent);

      component.orderDetailsCardComponent = orderDetailsCardComponent;

      const result = spyOn(component.orderDetailsCardComponent, 'submitSyncRequest');
      component.onSynOrderButtonClicked();

      expect(result).toHaveBeenCalled();
    });

    it('should call submitSyncRequest on SynOrderButton clicked when isSubmitted=false', () => {
      const fixture = TestBed.createComponent(OrdersComponent);
      const component = fixture.componentInstance;
      component.order = mockOrder;
      component.isSubmitted = false;
      fixture.detectChanges();

      const orderDetailsComponent = fixture.debugElement
        .query(By.directive(OrderDetailsComponent))
        .injector.get(OrderDetailsComponent);

      component.orderDetailsComponent = orderDetailsComponent;

      const result = spyOn(component.orderDetailsComponent, 'submitSyncRequest');
      component.onSynOrderButtonClicked();

      expect(result).toHaveBeenCalled();
    });
  });

  describe('checkConfirmEnabled', () => {
    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
    ].forEach((testData) => {
      it(`should return false when the order/quote is ${testData.order.isDigital} and status is ${testData.order.status}`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);
        ordersFacade.orderLines$ = of(mockOrderLineResponse);

        const fixture = TestBed.createComponent(OrdersComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const emits = [];
        component.isChangesPendingButtonsEnabled$.subscribe((enabled) => emits.push(enabled));
        component.checkChangesPendingButtonsEnabled();

        expect(emits).toEqual([false]);
      });
    });

    it(`should return false when the order/quote is digital with changes pending status and there is no order line with resolution changes pending`, () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);
      ordersFacade.orderLines$ = of(mockOrderLineResponse);

      const fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.isChangesPendingButtonsEnabled$.subscribe((enabled) => emits.push(enabled));
      component.checkChangesPendingButtonsEnabled();

      expect(emits).toEqual([false]);
    });

    it(`should return true when the order/quote is digital with changes pending status and there is at least an order line with resolution changes pending`, () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.order$ = of({ isDigital: true, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse);
      mockOrderLineResponse.items[0].responsePricing = {
        currency: 'USD',
        unitPrice: 100,
        uomQuantity: 10,
        quantity: 10,
        totalPrice: 100,
      };

      ordersFacade.orderLines$ = of(mockOrderLineResponse);

      const fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.isChangesPendingButtonsEnabled$.subscribe((enabled) => emits.push(enabled));
      component.checkChangesPendingButtonsEnabled();

      expect(emits).toEqual([true]);
    });
  });

  describe('applyChangesEnabled', () => {
    [
      { order: { isDigital: true, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: true, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Draft } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Ordered } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Submitted } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.ChangesPending } } as OrderResponse },
      { order: { isDigital: false, status: { value: OrderStatusEnum.Declined } } as OrderResponse },
    ].forEach((testData) => {
      it(`should return false when the order is ${testData.order.isDigital} and status is ${testData.order.status}`, () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.order$ = of(testData.order);
        ordersFacade.orderLines$ = of(mockOrderLinesResponse);

        const fixture = TestBed.createComponent(OrdersComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const emits = [];
        component.isChangesPendingButtonsEnabled$.subscribe((enabled) => emits.push(enabled));
        component.checkChangesPendingButtonsEnabled();

        expect(emits).toEqual([false]);
      });
    });
  });

  describe('setupOrderLines', () => {
    it('should setup Order Lines', () => {
      const fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      component.order = { ...mockOrder, id: 'id-1' };
      const orderService = TestBed.inject(OrderService);
      mockOrderLinesResponse.totalPages = 5;
      spyOn(orderService, 'getOrderLinesByOrderId').withArgs('id-1').and.returnValue(of(mockOrderLinesResponse));
      const ordersFacade = TestBed.inject(OrdersFacade);
      ordersFacade.orderLines$ = of(mockOrderLinesResponse);
      component.setupOrderLines();
      let expected = [];
      for (let i = 2; i <= mockOrderLinesResponse.totalPages; i++) {
        expected.push(...mockOrderLinesResponse.items);
      }
      expect(component.orderLines).toEqual(expected);
    });
  });

  describe('setVisibilityOfSyncButton', () => {
    it('the erpSync button should be visible when isSendToERPEnabled$ is true and erpSync.status is undefined', () => {
      let fixture = TestBed.createComponent(OrdersComponent);
      let ordersFacade = TestBed.inject(OrdersFacade);
      let stateService = TestBed.inject(StateService);

      let component = fixture.componentInstance;
      mockOrder.erpSync.status.value = undefined;

      stateService.isSendToERPEnabled$ = of(true);
      ordersFacade.order$ = of(mockOrder);

      component['setVisibilityOfSyncButton']();

      expect(component.isSendToERPEnabled).toEqual(true);
    });

    it('the erpSync button should not be visible when isSendToERPEnabled$ is true and erpSync.status has value', () => {
      let fixture = TestBed.createComponent(OrdersComponent);
      let ordersFacade = TestBed.inject(OrdersFacade);
      let stateService = TestBed.inject(StateService);
      let component = fixture.componentInstance;

      stateService.isSendToERPEnabled$ = of(true);
      mockOrder.erpSync.status.value = ProgressStatusEnum.Completed;
      ordersFacade.order$ = of(mockOrder);

      component['setVisibilityOfSyncButton']();

      expect(component.isSendToERPEnabled).toEqual(false);
    });
  });

  describe('setup vendorCode, erpJobCode', () => {
    const currentDate = new Date();
    const futureDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);

    let mockBillingAddress: CivicAddress;
    let mockDeliveryAddress: CivicAddress;

    mockBillingAddress = {
      address1: 'billing-address-1',
      address2: 'billing-address-2',
      stateProvince: 'billing-state',
      city: 'billing-city',
      postalCode: 'billing-postalCode',
      country: 'billing-country',
    } as CivicAddress;

    mockDeliveryAddress = {
      address1: 'delivery-address-1',
      address2: 'delivery-address-2',
      stateProvince: 'delivery-state',
      city: 'delivery-city',
      postalCode: 'delivery-postalCode',
      country: 'delivery-country',
    } as CivicAddress;

    [null, '', undefined].forEach((erpJobCode) =>
      it('should update the erpJobCode value from form with the erpJobCod from project procurement', () => {
        const mockOrder = {
          accountNumber: 'account-no-1',
          billing: mockBillingAddress,
          bomName: 'bom-name-1',
          contactEmails: ['contact-email-1'],
          erpSync: mockErp,
          id: 'id-1',
          internalNotes: 'internal-notes-1',
          isDigital: false,
          isEmailToSupplier: false,
          projectName: 'project-name-1',
          projectId: 'project-id-1',
          number: 'purchase-order-no-1',
          requiredByDate: futureDate,
          delivery: mockDeliveryAddress,
          status: { value: OrderStatusEnum.Ordered },
          supplierId: 'supplier-id',
          supplierName: 'supplier-name-1',
          totalCost: 1000,
          totalQuantity: 10,
          lastModified: new Date(),
          phaseType: 'Order',
          deliveryMethod: DeliveryMethodEnum.Delivery,
        } as OrderResponse;
        const fixture = TestBed.createComponent(OrdersComponent);
        const component = fixture.componentInstance;
        const stateService = TestBed.inject(StateService);
        const ordersFacade = TestBed.inject(OrdersFacade);

        mockOrder.erpSync = {
          erpJobCode: erpJobCode,
        } as ErpSync;
        ordersFacade.isLoadOrderSuccess$ = of({ orderResponse: mockOrder } as any);
        stateService.selectedProject$ = of({
          id: 'id',
          name: 'name',
          rootId: 'rootId',
          procurement: {
            erpJobCode: 'erpJobCode',
            estimator: 'estimator',
            projectManager: 'projectManager',
            accountProjectId: 'accountProjectId',
            internalProjectId: 'internalProjectId',
            suppliers: [],
          },
        });
        stateService.relationships$ = of({ ...mockRelationships, totalPages: 2 });
        spyOn(stateService, 'loadRelationships');
        spyOn(stateService, 'loadContacts');

        component.setupVendorCode();
        fixture.detectChanges();

        expect(component.erpJobCode).toEqual('erpJobCode');
      })
    );

    it("should setup vendorCode when it's present in order response", fakeAsync(() => {
      const fixture = TestBed.createComponent(OrdersComponent);
      const component = fixture.componentInstance;
      const stateService = TestBed.inject(StateService);
      const ordersFacade = TestBed.inject(OrdersFacade);
      mockOrder = {
        ...mockOrder,
        phaseType: 'Quote',
        erpSync: {
          vendorCode: 'vendorCode',
        } as ErpSync,
      };
      ordersFacade.isLoadOrderSuccess$ = of({ orderResponse: mockOrder } as any);
      stateService.relationships$ = of(mockRelationships);
      spyOn(stateService, 'loadRelationships');
      spyOn(stateService, 'loadContacts');

      component.setupVendorCode();
      tick(100);

      expect(component.vendorCode).toEqual('vendorCode');
    }));

    it('should update the erpJobCode value from form with the erpJobCode from database', () => {
      const ordersFacade = TestBed.inject(OrdersFacade);
      const fixture = TestBed.createComponent(OrdersComponent);
      const component = fixture.componentInstance;

      mockOrder.erpSync = {
        erpJobCode: '1234',
      } as ErpSync;

      ordersFacade.isLoadOrderSuccess$ = of({ orderResponse: mockOrder } as any);

      component.setupVendorCode();
      fixture.detectChanges();

      expect(component.erpJobCode).toEqual('1234');
    });
  });

  describe('onOrderDetailsChanged', () => {
    it('should enable save button from orderItemsCardComponent', () => {
      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;
      component.order = mockOrder;
      component.isSubmitted = true;
      fixture.detectChanges();
      const ordersFacade = TestBed.inject(OrdersFacade);
      const orderDetailsChangedSpy = spyOn(ordersFacade, 'orderDetailsChanged');
      const orderItemsCardComponent = fixture.debugElement
        .query(By.directive(OrderItemsCardComponent))
        .injector.get(OrderItemsCardComponent);
      component.orderItemsCardComponent = orderItemsCardComponent;

      component.onOrderDetailsChanged(mockOrder);

      expect(orderDetailsChangedSpy).toHaveBeenCalled();
      expect(component.saveDisabled).toBeFalse();
    });
  });

  describe('enableNewQuoteOrderUI', () => {
    it('should enable save button from orderItemsCardComponent', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureFlagData$ = of({ SX_NewQuoteOrderUI: true } as FeatureToggleData);
      fixture = TestBed.createComponent(OrdersComponent);
      component = fixture.componentInstance;

      component['enableNewQuoteOrderUI']();
      fixture.detectChanges();

      expect(component.newQuoteOrderUI).toBeTrue();
    });
  });
});
