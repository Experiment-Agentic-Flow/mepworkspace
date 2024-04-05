import { Component, EventEmitter, Input, OnChanges, Output } from "@angular/core";
import { OrderLineResponse, OrderResponse, OrderStatusEnum, ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";
import { filter, takeUntil } from "rxjs/operators";
import { RelationshipResponse } from "@hcworkspace/shared/content/distributor/management/model";
import { Subject } from "rxjs";
import { DatePipe } from "@angular/common";
import { TranslocoService } from "@ngneat/transloco";
import { OrderStatusService } from "../../services/order-status.service";
import { AbstractControl, FormBuilder, FormGroup } from "@angular/forms";
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-sxui-order-details-card',
  templateUrl: './order-details-card.component.html',
  styleUrls: ['./order-details-card.component.scss'],
  providers: [DatePipe]
})
export class OrderDetailsCardComponent implements OnChanges {

  @Input() order: OrderResponse = <OrderResponse>{};
  @Input() relationships: RelationshipResponse[] = [];
  @Input() vendorCode: string;
  @Input() erpJobCode: string;
  @Input() orderLines: OrderLineResponse[];
  @Output() detailsChanged = new EventEmitter();
  @Output() changedSubmittedToOrdered = new EventEmitter();
  @Output() validationChanged = new EventEmitter<{ isValid: boolean }>();
  @Output() syncOrderValidationChanged = new EventEmitter<boolean>();
  syncOrderEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  deliveryDetailsVisible = true;
  private unsubscribe$ = new Subject<void>();
  isStatusDisabled: boolean = false;
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  orderWasSync = false;
  glCodeVisible = true;
  isSyncSubmitted = false;
  isSendSubmitted = false;
  isDraft = false;
  enableERPValidation = false;
  isOrderReadonly = false;

  get statusControl() {
    return this.orderForm?.get('status');
  }

  get glCodeControl() {
    return this.orderForm?.get('glCode');
  }

  constructor(private datePipe: DatePipe,
              private translocoService: TranslocoService,
              private orderStatusService: OrderStatusService,
              private formBuilder: FormBuilder) {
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
    const ERPFieldRequiredValidator = (control: AbstractControl) => {
      if (this.enableERPValidation) {
        return this.requiredValidator(control);
      }
      return null;
    };
    this.orderForm = this.formBuilder.group({
      status: null,
      glCode: [null, [ERPFieldRequiredValidator]],
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        const order = cloneDeep(this.order);
        order.erpSync.glCode = this.glCodeControl.value;
        if (!order.isDigital) {
          order.status.value = this.statusControl.value?.key;
          const emitValue = order.status.value === OrderStatusEnum.Ordered;
          this.changedSubmittedToOrdered.emit(emitValue);
        }
        this.order = order;
        this.detailsChanged.emit(this.order);
      });
    this.orderForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.validationChanged.emit({ isValid: this.orderForm.valid });
    });
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
    return isEmpty ? { required: true } : null;
  }

  private onOrderChange() {
    this.checkOrderRequiredByDate(this.order);
    this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
    const status = this.orderStatuses.find(s => s.key === this.order.status.value);
    this.orderForm.patchValue(
        {
          status: status,
          glCode: this.order.erpSync.glCode,
        },
        { emitEvent: false }
    );
    this.isOrderReadonly =
        this.order.isDigital &&
        (this.order.status.value === OrderStatusEnum.Submitted ||
            this.order.status.value === OrderStatusEnum.Resubmitted ||
            this.order.status.value === OrderStatusEnum.ChangesPending
        );
    this.disableOrderFields();

    if(this.order.erpSync.status && this.order.erpSync.status?.value !== ProgressStatusEnum.Failed) {
      this.orderWasSync = true;
    }
  }

  private disableOrderFields() {
    if (this.isOrderReadonly) {
      this.statusControl.disable();
      this.glCodeControl.disable();
    }
  }

  changeGlCodeVisible(value: boolean) {
    if (!this.isOrderReadonly) {
      this.glCodeVisible = value;
    }
  }

  submitSyncRequest() {
    this.enableERPValidation = true;
    this.isSyncSubmitted = true;
    this.order.erpSync.erpJobCode = this.erpJobCode;
    this.order.erpSync.vendorCode = this.vendorCode;
    this.detailsChanged.emit(this.order);
    this.validateERPFields();
    this.syncOrderEvent.emit(true);
    this.syncOrderValidationChanged.emit(this.glCodeControl.valid && !!this.erpJobCode && !!this.vendorCode);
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

  onStatusChanged() {
    this.isSendSubmitted = false;
    this.isSyncSubmitted = false;
    this.isDraft = this.order.status.value === OrderStatusEnum.Draft;
    this.syncOrderValidationChanged.emit(false);
    this.syncOrderEvent.emit(false);
    this.validateERPFields();
  }

  private validateERPFields() {
    this.glCodeControl.updateValueAndValidity();
  }

  getStatusTranslation(status) {
    const orderStatus = this.orderStatuses.find((obj) => obj.key === status);
    return orderStatus.translation;
  }
}
