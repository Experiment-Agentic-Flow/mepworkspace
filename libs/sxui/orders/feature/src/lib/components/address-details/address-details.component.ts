import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { OrderResponse, OrderStatusEnum, PhaseTypeEnum } from "@hcworkspace/sxui/orders/model";
import { Observable, of, Subject } from "rxjs";
import { Contact } from "@hcworkspace/shared/platform/mep-contacts/model";
import { filter, map, takeUntil } from "rxjs/operators";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { ContactSelectComponent } from "@hcworkspace/shared-platform-mep-contacts-ui";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";
import isEqual from 'lodash.isequal';
import cloneDeep from 'lodash/cloneDeep';

@Component({
  selector: 'mep-address-details',
  templateUrl: './address-details.component.html',
  styleUrls: ['./address-details.component.scss'],
})
export class AddressDetailsComponent implements OnInit {

  deliveryMethods = ['Delivery', 'Pickup'];
  addressForm: FormGroup;
  isSendSubmitted = false;
  isSyncSubmitted = false;
  isSaveSubmitted = false;
  today = new Date().setHours(0, 0, 0, 0);
  orderContacts$: Observable<Partial<Contact>[]>;
  allContacts$: Observable<Partial<Contact>[]>;
  INTERNAL_NOTES_MAX_LENGTH = 500;
  internalNotesVisible: boolean = false;
  sameAddressIsCheck: boolean;
  sameAddressEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  isChecked: boolean;
  isOrderReadonly = false;
  isQuote = false;
  private unsubscribe$ = new Subject<void>();
  @Input() order: OrderResponse;
  @Input() erpJobCode: string;
  @Input() vendorCode: string;
  @Input() isDraft: boolean;
  @Output() detailsChanged = new EventEmitter();
  @ViewChild(ContactSelectComponent) contactSelectComponent: ContactSelectComponent;

  get contactEmailsControl() {
    return this.addressForm?.get('contactEmails');
  }

  get requiredByDateControl() {
    return this.addressForm?.get('requiredByDate');
  }

  get glCodeControl() {
    return this.addressForm?.get('glCode');
  }

  get internalNotesControl() {
    return this.addressForm?.get('internalNotes');
  }

  get deliveryMethodControl() {
    return this.addressForm?.get('deliveryMethod');
  }

  get shippingAddressControl() {
    return this.addressForm?.get('shippingAddress');
  }

  get billingAddressControl() {
    return this.addressForm?.get('billingAddress');
  }

  constructor(private formBuilder: FormBuilder,
              private ordersFacade: OrdersFacade,
              private stateService: StateService,) {
  }

  ngOnInit() {
    this.setupAddressForm();
    this.orderContacts$ = this.ordersFacade.order$.pipe(
      filter((order) => !!order),
      map((order) => (order.contactEmails ? order.contactEmails.map((email) => ({id: email, email: email})) : []))
    );

    this.allContacts$ = this.stateService.contacts$.pipe(
      map(response => response?.items.filter(contact => !this.contactEmailsControl.value?.includes(contact.email))),
      map(filteredContacts => filteredContacts ? filteredContacts.map(contact => ({
        id: contact.id,
        email: contact.email
      })) : [])
    );

    this.sameAddressEvent.subscribe((event: boolean) => {
      event
        ? this.shippingAddressControl?.patchValue(this.billingAddressControl?.value)
        : this.shippingAddressControl?.patchValue(null);
    });

    this.ordersFacade.order$
      .pipe(
        filter(order => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(order => {
        this.checkOrderRequiredByDate(this.order);

        this.addressesAreEqual();

        this.isOrderReadonly =
          this.order.isDigital &&
          (this.order.status.value === OrderStatusEnum.Submitted ||
            this.order.status.value === OrderStatusEnum.Resubmitted ||
            this.order.status.value === OrderStatusEnum.ChangesPending
          );

        this.disableOrderFields();

        this.isQuote = this.order.phaseType === PhaseTypeEnum.Quote;
        this.addressForm.patchValue(
          {
            contactEmails: this.order.contactEmails,
            requiredByDate: this.order.requiredByDate,
            internalNotes: this.order.internalNotes,
            glCode: this.order.erpSync.glCode,
            deliveryMethod: this.order.deliveryMethod
          },
          {emitEvent: false}
        );

        if (this.order.internalNotes) {
          this.internalNotesVisible = true;
        }

      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private disableOrderFields() {
    if (this.isOrderReadonly) {
      this.requiredByDateControl.disable();
      this.glCodeControl.disable();
      this.internalNotesControl.disable();
      this.deliveryMethodControl.disable();
    }
  }

  // the requiredByDate comes with a min value from the server
  // we don't want to display that so we change the value to null
  private checkOrderRequiredByDate(order: OrderResponse) {
    if (order.requiredByDate != null) {
      const orderDate = new Date(this.order.requiredByDate).toISOString();
      const minDate = new Date('0001-01-01T00:00:00Z').toISOString();

      if (orderDate === minDate) {
        order.requiredByDate = null;
      }
    }
  }

  addressesAreEqual() {
    let isBillingEpmty = this.addressIsEmpty(this.order.billing);
    let isDeliveryEmpty = this.addressIsEmpty(this.order.delivery);

    this.isChecked = isBillingEpmty && isDeliveryEmpty ? false : isEqual(this.order.billing, this.order.delivery);
  }

  private addressIsEmpty(civicAddress: CivicAddress): boolean {
    return this.allPropertiesAreNullOrEmpty(civicAddress);
  }

  private allPropertiesAreNullOrEmpty(obj: CivicAddress): boolean {
    return Object.values(obj).every((val) => val === '' || val === null || val === undefined);
  }

  setupAddressForm() {
    this.addressForm = this.formBuilder.group({
      contactEmails: [[], [this.contactEmailsValidator.bind(this)]],
      requiredByDate: [null, [this.requiredDateValidator.bind(this), this.minDateValidator.bind(this)]],
      glCode: [null, [Validators.required]],
      internalNotes: null,
      supplier: [[], [this.requiredValidator.bind(this)]],
      deliveryMethod: [this.deliveryMethods[0], Validators.required],
      shippingAddress: [null, [Validators.required]],
      billingAddress: [null, [Validators.required]],
    });

    this.addressForm.valueChanges
      .pipe(
        filter(() => !this.addressForm.pristine),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        const order = cloneDeep(this.order);
        order.contactEmails = this.contactEmailsControl.value;
        order.requiredByDate = this.requiredByDateControl.value;
        order.internalNotes = this.internalNotesControl.value;
        order.erpSync.glCode = this.glCodeControl.value;
        order.deliveryMethod = this.deliveryMethodControl.value;
        this.order = order;
        this.detailsChanged.emit(this.order);
      });
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
    return isEmpty ? {required: true} : null;
  }

  requiredDateValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
    if (isEmpty && this.isRequiredByDateValidationEnabled()) {
      return {required: true};
    }
    return null;
  }

  minDateValidator(control: AbstractControl) {
    const value = control?.value;
    const isFutureDate = value < new Date();

    if (isFutureDate === true && this.isRequiredByDateValidationEnabled()) {
      return {futureDate: true};
    }

    return null;
  }

  isRequiredByDateValidationEnabled(): boolean {
    return this.isDraft || this.order.isDigital;
  }

  isRequiredByDateMissing(): boolean {
    return (this.order.isDigital || this.isDraft) && this.requiredByDateControl?.errors?.required;
  }

  isShippingAddressMissing(): boolean {
    return this.shippingAddressControl?.errors?.required;
  }

  isBillingAddressMissing(): boolean {
    return this.billingAddressControl?.errors?.required;
  }

  requiredByDateIsNotInFuture(): boolean {
    return this.requiredByDateControl?.errors?.futureDate && !this.requiredByDateControl?.errors?.required && (this.isSendSubmitted || this.isSyncSubmitted)
  }

  onSelectedContactsChange(contacts) {
    const contactEmails = contacts.map((contact) => contact.email);
    this.contactEmailsControl.markAsDirty();
    this.contactEmailsControl.setValue(contactEmails);
    this.orderContacts$ = of(contacts);
    this.contactSelectComponent?.clearSelectedContacts();
  }

  contactEmailsValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (this.isSendSubmitted && isEmpty && !this.contactSelectComponent?.validateSelectedContacts()) {
      return {required: true};
    }

    if (this.contactSelectComponent) {
      this.contactSelectComponent.showRequiredValidatorError = false;
    }

    return null;
  }

  contactEmailHasValue(): boolean {
    return this.order.contactEmails === null || this.order.contactEmails?.length === 0;
  }

  getValue(value: string): string {
    return value || '--';
  }

  getAddress(property: string): string {
    const fullAddress = this.getFullAddress(property);
    return fullAddress ? fullAddress : '--';
  }

  getFullAddress(property: string): string {
    const address = this.order[property];
    let fullAddress: string;
    if (address) {
      const items = [
        address.address1,
        address.address2,
        address.city,
        address.stateProvince,
        address.postalCode,
        address.country
      ];
      fullAddress = items.every(item => !item) ? null : items.filter(item => item).join(' ');
    }
    return fullAddress;
  }

  changeInternalNotesVisibility() {
    this.internalNotesVisible = !this.internalNotesVisible;
  }

  onSameAddressCheckChange(event: { value: boolean }) {
    this.sameAddressIsCheck = event.value;
    this.sameAddressEvent.emit(event.value);
  }

}
