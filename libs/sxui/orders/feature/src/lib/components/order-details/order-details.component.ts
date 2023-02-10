import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup } from '@angular/forms';
import { combineLatest, merge, Observable, Subject } from 'rxjs';
import { filter, map, pairwise, takeUntil } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { ContactSelectComponent } from '@hcworkspace/shared-platform-mep-contacts-ui';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { OrderStatusService } from '../../services/order-status.service';
import { StateService } from '../../application-services/state.service';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-sxui-order-details',
  templateUrl: './order-details.component.html',
  styleUrls: ['./order-details.component.scss'],
})
export class OrderDetailsComponent implements OnInit {
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;
  @Input() syncOrderEnabled: boolean;
  @Output() detailsChanged = new EventEmitter();
  @Output() validationChanged = new EventEmitter<{ isFormValid: boolean }>();
  @Output() syncOrderValidationChnaged = new EventEmitter<boolean>();

  orderContacts$: Observable<Partial<Contact>[]>;
  orderStatuses: { key: OrderStatusEnum; translation: any }[];
  orderForm: FormGroup;
  order = <OrderViewModel>{};
  INTERNAL_NOTES_MAX_LENGTH = 500;
  selectedProjectAddress: string;
  isOrderReadonly = false;
  isOrderDraft = false;
  enableERPValidation = false;

  private unsubscribe$ = new Subject();
  sameAddressIsCheck: EventEmitter<boolean> = new EventEmitter<boolean>();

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
  get billingAddressControl() {
    return this.orderForm?.get('billingAddress');
  }
  get statusControl() {
    return this.orderForm?.get('status');
  }

  isSubmitted = false;
  isSyncSubmitted = false;
  isSendToERPEnabled$: Observable<boolean>;
  isDigitalOrdersEnabled$: Observable<boolean>;

  constructor(
    private formBuilder: FormBuilder,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private orderStatusService: OrderStatusService,
    private stateService: StateService,
    private matIconRegistry: MatIconRegistry,
    private domSanitzer: DomSanitizer,
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
    this.isDigitalOrdersEnabled$ = this.stateService.isDigitalOrdersEnabled$;

    this.matIconRegistry.addSvgIcon(
      'delivery-details',
      this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/delivery-details.svg')
    );

    this.matIconRegistry.addSvgIcon(
      'order-details',
      this.domSanitzer.bypassSecurityTrustResourceUrl('assets/icons/order-details.svg')
    );
  }

  submit() {
    this.isSubmitted = true;
    this.validate();
  }

  submitSyncRequest() {
    this.enableERPValidation = true;
    this.isSyncSubmitted = true;
    this.validateERPFields();
    this.syncOrderValidationChnaged.emit(
      this.erpJobCodeControl.valid && this.glCodeControl.valid && this.vendorCodeControl.valid
    );
    this.enableERPValidation = false;
  }

  ngOnInit(): void {
    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.selectedProjectAddress = project.address?.text;
    });

    this.setupOrderForm();

    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({ id: email, email: email })) : []))
    );

    combineLatest([this.ordersFacade.order$, this.ordersTranslocoLoadService.isTranslationLoaded$])
      .pipe(
        filter(([order, _]) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.order = cloneDeep(order);
        this.isOrderReadonly =
          this.order.isDigital &&
          (this.order.status === OrderStatusEnum.Submitted || this.order.status === OrderStatusEnum.Resubmitted);
        this.isOrderDraft = this.order.status === OrderStatusEnum.Draft;
        this.orderStatuses = this.orderStatusService.getOrderStatuses(this.order.isDigital);
        this.contactSelectComponent?.clearSelectedContacts();
        this.orderForm.patchValue(
          {
            status: this.order.status,
            isEmailToSupplier: this.order.isEmailToSupplier,
            contactEmails: this.order.contactEmails,
            requiredByDate: this.order.requiredByDate,
            shippingAddress: this.order.shippingAddress,
            billingAddress: this.order.billingAddress ? this.order.billingAddress : this.selectedProjectAddress,
            internalNotes: this.order.internalNotes,
            glCode: this.order.glCode,
            vendorCode: this.order.vendorCode,
            erpJobCode: this.order.erpJobCode,
          },
          { emitEvent: false }
        );
      });

    const changeOrder$ = this.ordersFacade.order$.pipe(
      pairwise(),
      filter(([previousOrder, currentOrder]) => previousOrder?.id != currentOrder?.id)
    );
    const saveOrderSuccess$ = this.ordersFacade.isSaveOrderSuccess$;
    const sendOrderSuccess$ = this.ordersFacade.isSendOrderSuccess$;
    merge(changeOrder$, saveOrderSuccess$, sendOrderSuccess$)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isSubmitted = false;
        this.orderForm.markAsPristine();
      });
  }

  onStatusChanged(_: any) {
    this.isSubmitted = false;
    this.isSyncSubmitted = false;
    this.isOrderDraft = this.order.status === OrderStatusEnum.Draft;
    this.syncOrderValidationChnaged.emit(false);
    this.validateERPFields();
    this.validate();
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.order.contactEmails = contactEmails;
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
  }

  onIsEmailToSupplierCheckChange(e: { value: boolean }) {
    this.isSubmitted = false;
    this.validate();
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (
      this.isSubmitted &&
      isEmpty &&
      this.isEmailToSupplierControl?.value &&
      !this.contactSelectComponent?.validateSelectedContacts()
    ) {
      return { required: true };
    }

    if (this.contactSelectComponent) {
      this.contactSelectComponent.showRequiredValidatorError = false;
    }

    return null;
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty && this.isFormValidationEnabled()) {
      return { required: true };
    }
    return null;
  }

  maxLenghtValidator(control: AbstractControl) {
    const value = control?.value;
    const validation = typeof value === 'string' && value.length > 50;

    if (validation && this.isFormValidationEnabled()) {
      return { maxlength: true };
    }

    return null;
  }

  getStatusTranslation(statusKey) {
    const orderStatus = this.orderStatuses.find((obj) => obj.key === statusKey);
    return orderStatus.translation;
  }

  onSameAddressCheckChange(event: { value: boolean }) {
    this.sameAddressIsCheck.emit(event.value);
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
      isEmailToSupplier: false,
      contactEmails: [[], [this.contactEmailsValidator.bind(this)]],
      requiredByDate: [null, [this.requiredValidator.bind(this)]],
      shippingAddress: [null, [this.requiredValidator.bind(this)]],
      billingAddress: [null, [this.requiredValidator.bind(this)]],
      glCode: [null, [ERPFieldRequiredValidator]],
      vendorCode: [null, [ERPFieldRequiredValidator]],
      erpJobCode: [null, [ERPFieldRequiredValidator, this.maxLenghtValidator.bind(this)]],
      internalNotes: null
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
        this.order.status = this.statusControl.value;

        this.detailsChanged.emit(this.order);
      });

    this.orderForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.validationChanged.emit({ isFormValid: this.orderForm.valid });
    });
  }

  private validateERPFields() {
    this.erpJobCodeControl.updateValueAndValidity();
    this.glCodeControl.updateValueAndValidity();
    this.vendorCodeControl.updateValueAndValidity();
  }

  private validate() {
    this.contactEmailsControl.updateValueAndValidity();
    this.requiredByDateControl.updateValueAndValidity();
    this.shippingAddressControl.updateValueAndValidity();
    this.billingAddressControl.updateValueAndValidity();
  }

  private isFormValidationEnabled() {
    var validationEnabled =
      (this.order.status && this.order.status !== OrderStatusEnum.Draft) ||
      this.isEmailToSupplierControl?.value ||
      this.order.isDigital;
    return validationEnabled;
  }
}
