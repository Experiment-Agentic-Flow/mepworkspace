import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from "@angular/core";
import { OrderLineResponse, OrderResponse, OrderStatusEnum, ProgressStatusEnum } from "@hcworkspace/sxui/orders/model";
import { filter, take, takeUntil } from "rxjs/operators";
import { RelationshipResponse } from "@hcworkspace/shared/content/distributor/management/model";
import { Subject } from "rxjs";
import { DatePipe, SlicePipe } from "@angular/common";
import { TranslocoService } from "@ngneat/transloco";
import { OrderStatusService } from "../../services/order-status.service";
import { AbstractControl, FormBuilder, FormGroup } from "@angular/forms";
import cloneDeep from 'lodash/cloneDeep';
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";

@Component({
  selector: 'mep-sxui-order-details-card',
  templateUrl: './order-details-card.component.html',
  styleUrls: ['./order-details-card.component.scss'],
  providers: [DatePipe, SlicePipe]
})
export class OrderDetailsCardComponent implements OnInit, OnChanges {

  @Input() order: OrderResponse = <OrderResponse>{};
  @Input() isSubmitted: boolean;
  @Input() isOrdered: boolean;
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
  showMore = false;
  internalNotesMaxLength = 250;

  get statusControl() {
    return this.orderForm?.get('status');
  }

  get glCodeControl() {
    return this.orderForm?.get('glCode');
  }

  constructor(private datePipe: DatePipe,
              private translocoService: TranslocoService,
              private orderStatusService: OrderStatusService,
              private ordersFacade: OrdersFacade,
              private slicePipe: SlicePipe,
              private formBuilder: FormBuilder) {
    this.setupOrderForm();
  }

  ngOnInit() {
    this.ordersFacade.isSyncOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.glCodeControl.disable({ emitEvent: false })
    });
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

    if(this.order.erpSync.status && this.order.erpSync.status?.value !== ProgressStatusEnum.Failed) {
      this.orderWasSync = true;
    }
    this.showMore = this.showMoreVisible();
  }

  changeGlCodeVisible(value: boolean) {
    this.glCodeVisible = value;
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

  getValue(value: string): string {
    return value || '--';
  }

  getAddress(property: string): string {
    const address = this.order[property];
    if (address) {
      const items = [
        address.address1,
        address.address2,
        address.city,
        address.stateProvince,
        address.postalCode,
        address.country
      ];
      return items.every(item => !item) ? '--' : items.filter(item => item).join(' ');
    }
    return '--';
  }

  getRequiredByDate(date: Date) {
    return this.datePipe.transform(date, this.translocoService.translate('orders.dateDisplayFormat')) || '--';
  }

  getInternalNotes(): string {
    return this.showMore
      ? this.slicePipe.transform(this.order.internalNotes, 0, this.internalNotesMaxLength) + '...'
      : this.order.internalNotes;
  }

  showMoreVisible(): boolean {
    return this.order?.internalNotes?.length > this.internalNotesMaxLength;
  }

  showMoreClick() {
    this.showMore = !this.showMore;
  }

  getContactEmails(): string {
    return this.order?.contactEmails?.length ? this.order.contactEmails.join(' ') : '--';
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
    this.detailsChanged.emit(this.order);
  }

  private validateERPFields() {
    this.glCodeControl.updateValueAndValidity();
  }

  getStatusTranslation(status) {
    const orderStatus = this.orderStatuses.find((obj) => obj.key === status);
    return orderStatus.translation;
  }
}
