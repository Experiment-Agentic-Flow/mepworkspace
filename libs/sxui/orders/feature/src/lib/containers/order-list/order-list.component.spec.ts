import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { OrderListComponent } from './order-list.component';
import { By } from '@angular/platform-browser';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../application-services/state.service';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';

describe('OrderListComponent', () => {
  let component: OrderListComponent;
  let fixture: ComponentFixture<OrderListComponent>;

  const stateServiceStub = {
    selectedProject$: of({})
  }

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
    isDeleteOrderFailure$: EMPTY
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        OrderListComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(OrderListGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set this.breadCrumbs$, when project is selected', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

    fixture = TestBed.createComponent(OrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
  });

  it('should set this.breadCrumbs$ without projects link, when project is not selected', async () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedProject$ = of(undefined);

      fixture = TestBed.createComponent(OrderListComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.ngOnInit();

      const breadCrumbComponent = fixture.debugElement
        .query(By.directive(MepBreadcrumbComponent))
        .injector.get(MepBreadcrumbComponent);

      expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
      expect(breadCrumbComponent.breadcrumbList[1].name).toEqual(undefined);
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

      const stateService = TestBed.inject(StateService);
      const ordersFcade = TestBed.inject(OrdersFacade);

      stateService.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);
      ordersFcade.orders$ = of(orderViews);

      fixture = TestBed.createComponent(OrderListComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.orders$.subscribe(orders => {
        expect(orders).toEqual(orderViews);
      });
    });

    it('should orderFacade.loadOrdersByProjectId called with the expected value', () => {
      const ordersFcade = TestBed.inject(OrdersFacade);
      const stateService = TestBed.inject(StateService);

      stateService.selectedProject$ = of({ id: '1', name: 'test-project' } as ProjectResponse);
      spyOn(ordersFcade, 'loadOrdersByProjectId');

      fixture = TestBed.createComponent(OrderListComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.ngOnInit();

      expect(ordersFcade.loadOrdersByProjectId).toHaveBeenCalledWith('1');
    });
  });
});
