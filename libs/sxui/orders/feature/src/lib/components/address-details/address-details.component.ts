import { Component, Input, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { OrderResponse } from "@hcworkspace/sxui/orders/model";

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
  @Input() order: OrderResponse;
  @Input() isDraft: boolean;

  get isEmailToSupplierControl() {
    return this.addressForm?.get('isEmailToSupplier');
  }

  get requiredByDateControl() {
    return this.addressForm?.get('requiredByDate');
  }

  constructor(private formBuilder: FormBuilder,) {
  }

  ngOnInit() {
    this.setupAddressForm();
  }

  setupAddressForm() {
    this.addressForm = this.formBuilder.group({
      deliveryMethod: new FormControl(this.deliveryMethods[0], [Validators.required]),
      requiredByDate: [null, [this.requiredDateValidator.bind(this), this.minDateValidator.bind(this)]],
    });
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
    return this.isEmailToSupplierControl?.value || this.isDraft || this.order.isDigital;
  }

  isRequiredByDateMissing(): boolean {
    return (this.order.isDigital || (this.isDraft && this.addressForm.get('requiredByDate')?.errors?.required) || this.addressForm.get('isEmailToSupplier')?.value) && this.addressForm.get('requiredByDate')?.errors?.required
  }

  requiredByDateIsNotInFuture(): boolean {
    return this.addressForm.get('requiredByDate')?.errors?.futureDate && !this.addressForm.get('requiredByDate')?.errors?.required && (this.isSendSubmitted || this.isSyncSubmitted)
  }

}
