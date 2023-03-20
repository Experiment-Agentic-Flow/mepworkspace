import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ResolutionEnum, OrderLineResponse, Paginated } from '@hcworkspace/sxui/orders/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { OrderItemsResolutionCellTemplateComponent } from './order-items-resolution-cell-template.component';

describe('OrderItemsResolutionCellTemplateComponent', () => {
  let component: OrderItemsResolutionCellTemplateComponent;
  let fixture: ComponentFixture<OrderItemsResolutionCellTemplateComponent>;

  beforeEach(async () => {
    const ordersFacadeStub = MockService(OrdersFacade, {
      order$: EMPTY,
      orderLines$: EMPTY,
    });

    const orderServiceStub = MockService(OrderService, {
      getOrderLinesByOrderId: () => EMPTY
    });

    await TestBed.configureTestingModule({
      imports: [MockModule(DxTemplateModule), TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [OrderItemsResolutionCellTemplateComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: OrdersFacade, useFactory: () => ordersFacadeStub },
        { provide: OrderService, useFactory: () => orderServiceStub }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isResolutionOptionsVisible', () => {
    [
      { cell: { data: { quantity: 10, supplierQuantity: 0, totalPrice: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 0, totalPrice: 10, supplierPrice: 100 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 5, totalPrice: 10, supplierPrice: 10 } }, expect: true },
      { cell: { data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 100 } }, expect: true },
      { cell: { data: { quantity: 10, supplierQuantity: 5, totalPrice: 10, supplierPrice: 100 } }, expect: true },
    ].forEach((testData) => {
      it('should return visibility of resolution cell', () => {
        const result = component.isResolutionOptionsVisible(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });

  describe('isResolutionAccepted', () => {
    [
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Accepted
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      }
    ].forEach((testData) => {
      it('should verify if an order line has the resolution accepted', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(testData.orderLines);

        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.isResolutionAccepted(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });

  describe('isResolutionDeclined', () => {
    [
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Accepted
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: false,
      },
      {
        orderLines: {
          items: [{
            id: 'id-1',
            resolution: ResolutionEnum.Declined
          }] as OrderLineResponse[],
        } as Paginated<OrderLineResponse>,
        cell: { data: { id: 'id-1' } },
        expect: true,
      }
    ].forEach((testData) => {
      it('should verify if an order line has the resolution declined', () => {
        const ordersFacade = TestBed.inject(OrdersFacade);
        ordersFacade.orderLines$ = of(testData.orderLines);

        const fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const result = component.isResolutionDeclined(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });
});
