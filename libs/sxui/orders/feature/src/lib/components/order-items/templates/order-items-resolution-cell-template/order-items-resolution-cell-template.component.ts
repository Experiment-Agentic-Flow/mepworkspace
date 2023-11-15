import { ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderLineResponse, ResolutionEnum } from '@hcworkspace/sxui/orders/model';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-order-resolution-cell-template',
  templateUrl: 'order-items-resolution-cell-template.component.html',
  styleUrls: ['./order-items-resolution-cell-template.component.scss'],

  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsResolutionCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly unsubscribe$ = new Subject<void>();
  public orderLines: OrderLineResponse[];

  constructor(private ordersFacade: OrdersFacade, private orderSerice: OrderService) {
    super();
  }

  ngOnInit(): void {
    this.loadOrderLines();
  }

  isResolutionAccepted(cell) {
    return this.orderLines.find((orderLine) => orderLine.id === cell.data.id)?.resolution === ResolutionEnum.Accepted;
  }

  isResolutionDeclined(cell) {
    return this.orderLines.find((orderLine) => orderLine.id === cell.data.id)?.resolution === ResolutionEnum.Declined;
  }

  onClickEvent(orderId: string, isAccepted: boolean) {
    let resolution = isAccepted ? ResolutionEnum.Accepted : ResolutionEnum.Declined;

    this.ordersFacade.setOrderLineResolution(orderId, resolution);
  }

  isResolutionOptionsVisible(cell) {
    return (
      !!cell.data &&
      cell.data.responsePricing?.quantity > 0 &&
      (cell.data.responsePricing?.totalPrice !== cell.data.requestPricing.totalPrice ||
       cell.data.responsePricing?.quantity !== cell.data.requestPricing.quantity)
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  private loadOrderLines() {
    let results: OrderLineResponse[] = [];
    let orderId: string;

    this.ordersFacade.order$.pipe(takeUntil(this.unsubscribe$)).subscribe((order) => {
      orderId = order?.id;
    });

    this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      if(result?.items) {
        results = [...result.items];
      }

      for(let index = 2; index <= result?.totalPages; index++) {
        this.orderSerice.getOrderLinesByOrderId(orderId).pipe(
          map(
            (pageResult) =>
              <Paginated<OrderLineResponse>> {
                ...pageResult,
                items: [...pageResult?.items].map(
                  (orderLines) => <OrderLineResponse>{ ...orderLines }
                )
              }
          )
        ).subscribe((response) => {
          response.items.forEach((item) => {
            results.push(item);
          })
        });
      }

      this.orderLines = results;
    });
  }
}
