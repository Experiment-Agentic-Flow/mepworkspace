import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { QuoteAndOrderListComponent } from './quote-and-order-list.component';
import { By } from '@angular/platform-browser';
import { OrderListGridComponent } from '../../components/order-list-grid/order-list-grid.component';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderSummaryResponse, ProcurementPage } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../application-services/state.service';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('QuoteAndOrderListComponent', () => {
  let component: QuoteAndOrderListComponent;
  let fixture: ComponentFixture<QuoteAndOrderListComponent>;
  let mockOrderSummary1, mockOrderSummary2: OrderSummaryResponse;
  let mockOrderSummaries: ProcurementPage<OrderSummaryResponse>

  beforeEach(async () => {
    mockOrderSummary1 = {
      id: 'id-1',
      number: 'number-1',
      supplier: 'supplier-1',
      projectId: 'projectId-1',
      projectName: 'projectName-1',
      bomId: 'bomId-1',
      bomName: 'bomName-1',
      requiredByDate: new Date(),
      lastModifiedDate: new Date(),
      totalCost: 1,
      totalQuantity: 1,
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummary2 = {
      id: 'id-2',
      number: 'number-2',
      supplier: 'supplier-2',
      projectId: 'projectId-1',
      projectName: 'projectName-2',
      bomId: 'bomId-2',
      bomName: 'bomName-2',
      requiredByDate: new Date(),
      lastModifiedDate: new Date(),
      totalCost: 2,
      totalQuantity: 2,
      status: { value: OrderStatusEnum.Draft }
    } as OrderSummaryResponse;

    mockOrderSummaries = {
      items: [mockOrderSummary1, mockOrderSummary2],
      itemCount: 2,
      totalPages: 2,
      totalItems: 2,
      pageNumber: 1,
      pageSize: 2
    } as ProcurementPage<OrderSummaryResponse>;

    const stateServiceStub = {
      selectedProject$: of({}),
    };

    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orderSummaries$: EMPTY,
      orderLines$: EMPTY,
      isLoadOrder$: EMPTY,
      orderIds$: EMPTY,
      ordersBreadcrumbs$: EMPTY,
      orderSelected: () => {},
      deleteOrder: () => {},
      isDeleteOrderSuccess$: EMPTY,
      isDeleteOrderFailure$: EMPTY,
    });

    const orderServiceStub = MockService(OrderService, {
      getOrderSummaries: () => EMPTY,
      getOrderLinesByOrderId: () => EMPTY
    });

    await TestBed.configureTestingModule({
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
      declarations: [
        QuoteAndOrderListComponent,
        MockComponent(MepBreadcrumbComponent),
        MockComponent(OrderListGridComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrderService, useFactory: () => orderServiceStub }
      ],
    }).compileComponents();
  });

  afterEach(() => {
    fixture.destroy();
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should set this.breadCrumbs$, when project is selected', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of({ name: 'test-project' } as ProjectResponse);

    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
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

    fixture = TestBed.createComponent(QuoteAndOrderListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();

    const breadCrumbComponent = fixture.debugElement
      .query(By.directive(MepBreadcrumbComponent))
      .injector.get(MepBreadcrumbComponent);

    expect(breadCrumbComponent.breadcrumbList.length).toEqual(3);
    expect(breadCrumbComponent.breadcrumbList[1].name).toEqual(undefined);
  });

  describe('GetOrderSummaries', () => {
    it('should get order summaries from server', () => {
      const stateService = TestBed.inject(StateService);
      const ordersFcade = TestBed.inject(OrdersFacade);

      ordersFcade.orderSummaries$ = of(mockOrderSummaries);
      stateService.selectedProject$ = of({ id: 'projectId-1', name: 'test-project' } as ProjectResponse);
      spyOn(ordersFcade, 'loadOrderSummariesByProjectId');

      fixture = TestBed.createComponent(QuoteAndOrderListComponent);
      fixture.detectChanges();

      expect(ordersFcade.loadOrderSummariesByProjectId).toHaveBeenCalledWith('projectId-1', 1, 100);
    });
  });
});
