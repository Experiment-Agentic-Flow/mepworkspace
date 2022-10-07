import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { StateService } from '../../application-services/state.service';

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
  @Output() validationChanged = new EventEmitter<{ isFormValid: boolean }>();
  @Output() syncOrderValidationChnaged = new EventEmitter<boolean>();

  orderContacts$: Observable<Partial<Contact>[]>;
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderViewModel>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;
  OrderStatus = OrderStatusEnum;
  selectedProjectAddress: string;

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
  get glCodeControl() {
    return this.orderForm?.get('glCode');
  }
  get vendorCodeControl() {
    return this.orderForm?.get('vendorCode');
  }
  get erpJobCodeControl() {
    return this.orderForm?.get('erpJobCode');
  }
  get internalNotesControl() {
    return this.orderForm?.get('internalNotes');
  }
  get orderStatus() {
    return this.order.status;
  }
  get billingAddressControl() {
    return this.orderForm?.get('billingAddress');
  }

  isSubmitted = false;
  isSyncSubmitted = false;
  isSendToERPEnabled$: Observable<boolean>;

  constructor(
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private stateService: StateService
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
  }

  submit() {
    this.isSubmitted = true;
    this.validate();
  }

  submitSyncRequest() {
    this.isSyncSubmitted = true;

    this.isSendToERPEnabled$.subscribe((result) => {
      if(result === true) {
        this.orderForm.controls.glCode.setValidators([Validators.required]);
        this.orderForm.controls.vendorCode.setValidators([Validators.required]);
        this.orderForm.controls.erpJobCode.setValidators([Validators.required, Validators.maxLength(50)]);
      }
    });

    this.validateSyncRequest();
    this.syncOrderValidationChnaged.emit(this.erpJobCodeControl.valid
      && this.glCodeControl.valid && this.vendorCodeControl.valid);
  }

  ngOnInit(): void {
    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProjectAddress = project.address?.text;
    });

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
    this.isSubmitted = false;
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
      billingAddress: null,
      glCode: null,
      vendorCode: null,
      erpJobCode: null,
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
        this.order.billingAddress = this.billingAddressControl.value;
        this.order.erpJobCode = this.erpJobCodeControl.value;
        this.order.glCode = this.glCodeControl.value;
        this.order.vendorCode = this.vendorCodeControl.value;

        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges
      .pipe(
        takeUntil(this.unsubscribe$)
      )
      .subscribe((_) => {
        this.validationChanged.emit({ isFormValid: this.orderForm.valid });
      });
  }

  private resetForm() {
    this.isSubmitted = false;
    this.contactSelectComponent?.clearSelectedContacts();
    this.orderForm.markAsPristine();
    this.orderForm.reset(
      {
        status: this.order.status,
        isEmailToSupplier: this.order.isEmailToSupplier,
        contactEmails: this.order.contactEmails,
        requiredByDate: this.order.requiredByDate,
        shippingAddress: this.order.shippingAddress,
        billingAddress: this.order.billingAddress ? this.order.billingAddress : this.selectedProjectAddress,
        internalNotes: this.order.internalNotes,
      },
      { emitEvent: false }
    );
  }

  private validateSyncRequest() {
    this.erpJobCodeControl.updateValueAndValidity();
    this.glCodeControl.updateValueAndValidity();
    this.vendorCodeControl.updateValueAndValidity();
  }

  private validate() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
    this.shippingAddressControl.updateValueAndValidity();
  }

  private isFormValidationEnabled() {
    var validationEnabled = (this.order.status && this.order.status !== OrderStatusEnum.Draft) || this.isEmailToSupplierControl?.value || this.order.isDigital;
    return validationEnabled;
  }
}
