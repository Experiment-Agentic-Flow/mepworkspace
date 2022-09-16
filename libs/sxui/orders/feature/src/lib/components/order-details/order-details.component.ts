import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeUntil, tap } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit, OnChanges {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  @Input() isDraftValidationEnabled = false;
  @Output() detailsChanged = new EventEmitter();
  @Output() statusChanged = new EventEmitter<OrderStatusEnum>();
  @Output() emailToSupplierCheckChanged = new EventEmitter<boolean>();
  @Output() validationChanged = new EventEmitter<{ isFormValid: boolean }>();

  orderContacts$: Observable<Partial<Contact>[]>;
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

  private isSubmitted = false;

  constructor(
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    // if(!changes.isDraftValidationEnabled.isFirstChange && changes.isDraftValidationEnabled.currentValue && this.isSubmitted) {
    //   console.log("draft validation flag changed & previously subbmitted...validating");
    //   this.validate();
    // }
  }

  submit() {
    this.isSubmitted = true;
    this.validate();
  }

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupOrderStatuses();
    });

    this.setupOrderForm();

    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({ id: email, email: email })) : []))
    );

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
    this.statusChanged.emit(this.order.status);
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
  }

  onIsEmailToSupplierCheckChange(e: { value: boolean }) {
    if(e.value) {
      this.isSubmitted = false;
    }
    
    this.isDraftValidationEnabled = e.value;
    this.emailToSupplierCheckChanged.emit(e.value);
    this.validate();
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;
    if (isEmpty && this.isEmailToSupplierControl?.value && !this.contactSelectComponent?.validateSelectedContacts()) {
      return { required: true }
    }
    return null;
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof(value) === 'string' && value.trim() === '');

    if (isEmpty && this.isFormValidationEnabled()) {
      return { required: true };
    }
    return null;
  }

  getStatusTranslation(statusKey) {
    const orderStatus = this.orderStatuses.find((obj) => obj.key === statusKey);
    return orderStatus.translation;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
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
      requiredByDate: [null, [this.requiredValidator.bind(this)]],
      shippingAddress: [null, [this.requiredValidator.bind(this)]],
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
      .subscribe((_) => {
        this.validationChanged.emit({ isFormValid: this.orderForm.valid });
      });
  }

  private resetForm() {
    this.isSubmitted = false;
    this.isDraftValidationEnabled = false;
    this.contactSelectComponent?.clearSelectedContacts();
    this.orderForm.markAsPristine();
    this.orderForm.reset(
      {
        status: this.order.status,
        isEmailToSupplier: this.order.isEmailToSupplier,
        contactEmails: this.order.contactEmails,
        requiredByDate: this.order.requiredByDate,
        shippingAddress: this.order.shippingAddress,
        internalNotes: this.order.internalNotes,
      },
      { emitEvent: false }
    );
  }

  private validate() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
    this.shippingAddressControl.updateValueAndValidity();
  }

  private isFormValidationEnabled() {
    return (this.order.status && this.order.status !== OrderStatusEnum.Draft) || this.isDraftValidationEnabled;
  }
}
