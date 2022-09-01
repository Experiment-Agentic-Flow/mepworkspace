import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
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

  @Output() detailsChanged = new EventEmitter();
  @Output() statusChanged = new EventEmitter<OrderStatusEnum>();
  @Output() emailToSupplierCheckChanged = new EventEmitter<boolean>();
  @Output() requiredDetailsValidationChanged = new EventEmitter<boolean>();

  contacts$ = of([]);
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderViewModel>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;
  OrderStatus = OrderStatusEnum;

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
  get orderStatus() {
    return this.order.status;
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
    this.forceRevalidation();
    this.statusChanged.emit(this.order.status);
  }

  private forceRevalidation() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
    this.shippingAddressControl.updateValueAndValidity();
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
  }

  onIsEmailToSupplierCheckChange(event) {
    this.forceRevalidation();
    this.emailToSupplierCheckChanged.emit(event.value);
  }

  whitespaceValidator(control: AbstractControl) {
    const value = control?.value?.toString() || '';
    const isEmpty = value.trim() === '';
    return isEmpty ? { whitespace: true } : null;
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;
    if (this.isEmailToSupplierControl?.value && !this.contactSelectComponent?.validateSelectedContacts()) {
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
    const orderStatusConditionalValidator = (validator: (control: AbstractControl) => ValidationErrors | null) => {
      return (control: AbstractControl) => {
        if(!this.orderStatus || this.orderStatus === OrderStatusEnum.Draft) {
          return null;
        }
        else {
          return validator(control); 
        }
      }
    }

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

        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges
      .pipe(
        filter(() => !this.orderForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.requiredDetailsValidationChanged.emit(this.orderForm.valid);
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
