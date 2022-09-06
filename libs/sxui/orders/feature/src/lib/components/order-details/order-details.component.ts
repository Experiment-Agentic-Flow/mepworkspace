import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  @Output() orderDetailsChanged = new EventEmitter();
  @Output() orderStatusChanged = new EventEmitter<OrderStatusEnum>();
  @Output() orderEmailToSupplierCheckChanged = new EventEmitter<boolean>();
  @Output() orderRequiredDetailsValidationChanged = new EventEmitter<boolean>();
  @Output() orderContactEmailsChanged = new EventEmitter<string[]>();

  contacts$ = of([]);
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderViewModel>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;

  private unsubscribe$ = new Subject();

  get isEmailToSupplierControl() {
    return this.orderForm?.get('isEmailToSupplier');
  }
  get contactEmailsControl() {
    return this.orderForm?.get('contactEmails');
  }
  get requiredByDateControl() {
    return this.orderForm?.get('requiredByDate');
  }
  get shippingAddressControl() {
    return this.orderForm?.get('shippingAddress');
  }
  get internalNotesControl() {
    return this.orderForm?.get('internalNotes');
  }

  constructor(
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupOrderStatuses();
    });

    this.setupOrderForm();

    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.order = cloneDeep(order);
        this.resetForm();
      });
  }

  onStatusChanged(event) {
    this.order.status = event.key;
    this.orderForm.markAsDirty();
    this.orderForm.get('status').setValue(event.key);

    this.forceRevalidation();

    this.orderStatusChanged.emit(this.order.status);
  }

  private isEmailRequired() {
    return this.isEmailToSupplierControl?.value;
  }

  private forceRevalidation() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
    this.shippingAddressControl.updateValueAndValidity();
  }

  onSelectedContactsChange(event) {
    const contactEmails = event.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    const contactEmailsControl = this.contactEmailsControl;
    contactEmailsControl.markAsDirty();
    contactEmailsControl.setValue(contactEmails);
    this.orderContactEmailsChanged.emit(contactEmails);
  }

  onIsEmailToSupplierCheckChange(event) {
    this.forceRevalidation();

    this.orderEmailToSupplierCheckChanged.emit(event.value);
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty && this.order.status !== OrderStatusEnum.Draft ? { whitespace: true } : null;
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;
    if (this.isEmailRequired() && !this.contactSelectComponent?.validateSelectedContacts()) {
      return isEmpty ? { required: true } : null;
    }
    return null;
  }

  requiredByDateValidator(control: AbstractControl) {
    const value = control?.value || undefined;
    const isEmpty = !value;
    return isEmpty && this.order.status !== OrderStatusEnum.Draft ? { required: true } : null;
  }

  private setupOrderStatuses() {
    this.orderStatuses = [
      {
        key: OrderStatusEnum.Draft,
        translation: this.translocoService.translateObject('orders.orderStatuses.draft'),
      },
      {
        key: OrderStatusEnum.Submitted,
        translation: this.translocoService.translateObject('orders.orderStatuses.submitted'),
      },
      {
        key: OrderStatusEnum.Ordered,
        translation: this.translocoService.translateObject('orders.orderStatuses.ordered'),
      },
      {
        key: OrderStatusEnum.Declined,
        translation: this.translocoService.translateObject('orders.orderStatuses.declined'),
      },
    ];
  }

  private setupOrderForm() {
    this.orderForm = this.formBuilder.group({
      status: null,
      isEmailToSupplier: false,
      contactEmails: [[], [this.contactEmailsValidator.bind(this)]],
      requiredByDate: [null, [this.requiredByDateValidator.bind(this)]],
      shippingAddress: [null, [this.whitespaceValidator.bind(this)]],
      internalNotes: null,
    });

    this.orderForm.valueChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.order.isEmailToSupplier = this.isEmailToSupplierControl.value;
        this.order.contactEmails = this.contactEmailsControl.value;
        this.order.requiredByDate = this.requiredByDateControl.value;
        this.order.shippingAddress = this.shippingAddressControl.value;
        this.order.internalNotes = this.internalNotesControl.value;

        this.orderDetailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.orderRequiredDetailsValidationChanged.emit(this.orderForm.valid);
      });
  }

  private resetForm() {
    this.contactSelectComponent?.clearSelectedContacts();
    this.orderForm.reset({
      status: this.order.status,
      isEmailToSupplier: this.order.isEmailToSupplier,
      contactEmails: this.order.contactEmails,
      requiredByDate: this.order.requiredByDate,
      shippingAddress: this.order.shippingAddress,
      internalNotes: this.order.internalNotes,
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
