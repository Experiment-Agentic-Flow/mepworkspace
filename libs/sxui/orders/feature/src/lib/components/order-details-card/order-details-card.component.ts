import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from "@angular/core";
import { OrderResponse, OrderStatusEnum } from "@hcworkspace/sxui/orders/model";
import { filter, takeUntil } from "rxjs/operators";
import { RelationshipResponse } from "@hcworkspace/shared/content/distributor/management/model";
import { Subject } from "rxjs";
import { DatePipe } from "@angular/common";
import { TranslocoService } from "@ngneat/transloco";
import { OrderStatusService } from "../../services/order-status.service";
import { FormBuilder, FormGroup } from "@angular/forms";

@Component({
  selector: 'mep-sxui-order-details-card',
  templateUrl: './order-details-card.component.html',
  styleUrls: ['./order-details-card.component.scss'],
  providers: [DatePipe]
})
export class OrderDetailsCardComponent implements OnInit, OnChanges {

  @Input() order: OrderResponse = <OrderResponse>{};
  @Input() relationships: RelationshipResponse[] = [];
  @Input() vendorCode: string;
  @Input() erpJobCode: string;
  @Output() detailsChanged = new EventEmitter();
  deliveryDetailsVisible = true;
  private unsubscribe$ = new Subject<void>();
  isStatusDisabled: boolean = false;
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;

  get statusControl() {
    return this.orderForm?.get('status');
  }

  constructor(private datePipe: DatePipe,
              private translocoService: TranslocoService,
              private orderStatusService: OrderStatusService,
              private formBuilder: FormBuilder) {
  }

  ngOnInit() {
    this.setupOrderForm();
  }

  ngOnChanges() {
    if (this.order?.id) {
      this.onOrderChange();
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private setupOrderForm() {
    this.orderForm = this.formBuilder.group({
      status: null,
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (!this.order.isDigital) {
          this.order.status.value = this.statusControl.value;
        }
        this.detailsChanged.emit(this.order);
      });
  }

  private onOrderChange() {
    this.checkOrderRequiredByDate(this.order);
    this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
    const status = this.orderStatuses.find(s => s.key === this.order.status.value);
    this.statusControl?.patchValue(status, {emitEvent: false});
  }

  getValue(value: string | Date): string | Date {
    return value || '--';
  }

  getRequiredByDate(date: Date) {
    return this.datePipe.transform(date, this.translocoService.translate('orders.dateDisplayFormat'));
  }

  // the requiredByDate comes with a min value from the server
  // we don't want to display that, so we change the value to null
  private checkOrderRequiredByDate(order: OrderResponse) {
    if (order.requiredByDate != null) {
      let orderDate = new Date(this.order.requiredByDate).toISOString();
      let minDate = new Date('0001-01-01T00:00:00Z').toISOString();

      if (orderDate === minDate) {
        order.requiredByDate = null;
      }
    }
  }
}
