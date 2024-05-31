import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { OrderResponse } from "@hcworkspace/sxui/orders/model";
import { Observable, of } from "rxjs";
import { Contact } from "@hcworkspace/shared/platform/mep-contacts/model";
import { filter, map } from "rxjs/operators";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { ContactSelectComponent } from "@hcworkspace/shared-platform-mep-contacts-ui";
import { StateService } from "@hcworkspace/sxui/orders/feature";

@Component({
  selector: 'mep-address-details',
  templateUrl: './address-details.component.html',
  styleUrls: ['./address-details.component.scss'],
})
export class AddressDetailsComponent implements OnInit {

  deliveryMethods = ['delivery', 'pickup'];
  addressForm: FormGroup;
  isSendSubmitted = false;
  isSyncSubmitted = false;
  isSaveSubmitted = false;
  today = new Date().setHours(0, 0, 0, 0);
  orderContacts$: Observable<Partial<Contact>[]>;
  allContacts$: Observable<Partial<Contact>[]>;
  INTERNAL_NOTES_MAX_LENGTH = 500;
  internalNotesVisible: boolean = false;
  @Input() order: OrderResponse;
  @Input() erpJobCode: string;
  @Input() vendorCode: string;
  @Input() isDraft: boolean;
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
  get statusControl() {
    return this.addressForm?.get('status');
  }
  get supplierControl() {
    return this.addressForm?.get('supplier');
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
  }

  setupAddressForm() {
    this.addressForm = this.formBuilder.group({
      contactEmails: [[], [this.contactEmailsValidator.bind(this)]],
      requiredByDate: [null, [this.requiredDateValidator.bind(this), this.minDateValidator.bind(this)]],
      glCode: [null, [this.requiredValidator]],
      internalNotes: null,
      supplier: [[], [this.requiredValidator.bind(this)]],
      deliveryMethod: [this.deliveryMethods[0], Validators.required],
      shippingAddress: [null, [Validators.required]],
      billingAddress: [null, [Validators.required]],
    });
  }

  requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
    return isEmpty ? { required: true } : null;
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

  showNotes() {
    this.internalNotesVisible = !this.internalNotesVisible;
  }

}
