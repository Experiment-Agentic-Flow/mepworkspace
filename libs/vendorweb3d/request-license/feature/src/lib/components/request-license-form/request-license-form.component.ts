import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { PRIVACY_TEXT } from '@hcworkspace/vendorweb3d/request-license/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-request-license-form',
  templateUrl: './request-license-form.component.html',
  styleUrl: './request-license-form.component.scss',
})
export class RequestLicenseFormComponent {
  @Output() formSubmitted = new EventEmitter<boolean>();
  requestLicenseForm: FormGroup;
  formSubmitAction: boolean = false;

  get firstName(): FormControl {
    return this.requestLicenseForm.get('firstName') as FormControl;
  }

  get lastName(): FormControl {
    return this.requestLicenseForm.get('lastName') as FormControl;
  }

  get email(): FormControl {
    return this.requestLicenseForm.get('email') as FormControl;
  }

  get companyName(): FormControl {
    return this.requestLicenseForm.get('companyName') as FormControl;
  }

  get companyAddress(): FormControl {
    return this.requestLicenseForm.get('companyAddress') as FormControl;
  }

  get phoneNumber(): FormControl {
    return this.requestLicenseForm.get('phoneNumber') as FormControl;
  }

  get procurementLicense(): FormControl {
    return this.requestLicenseForm.get('procurementLicense') as FormControl;
  }
  get vdcLicense(): FormControl {
    return this.requestLicenseForm.get('vdcLicense') as FormControl;
  }

  constructor(
    private authFacade: MepAuthenticateFacade,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit() {
    this.setupForm();
    this.authFacade.sessionToken$.subscribe((data) => {
      //TODO: temporary set custom email and name
      const email = data?.email || 'custom_email@gmail.com';
      const name = data?.name || 'Custom Name';
      const [firstName, lastName] = name.split(' ');
      this.requestLicenseForm.patchValue({ email: email, firstName: firstName, lastName: lastName });
    });
  }

  setupForm(): void {
    this.requestLicenseForm = this.formBuilder.group({
      firstName: ['', [Validators.required, Validators.maxLength(255)]],
      lastName: ['', [Validators.required, Validators.maxLength(255)]],
      email: ['', [Validators.required, Validators.maxLength(255), Validators.email]],
      companyName: ['', [Validators.required, Validators.maxLength(255)]],
      companyAddress: ['', [Validators.required, Validators.maxLength(512)]],
      phoneNumber: ['+1', [Validators.required, Validators.pattern('^\\+1[0-9]{10}$')]],
      procurementLicense: [0],
      vdcLicense: [0],
    });
  }

  onSubmit() {
    this.formSubmitAction = true;
    if (!this.requestLicenseForm.invalid) {
      console.log(this.requestLicenseForm.value, 'FormValues');
      this.formSubmitted.emit(true);
    }
  }

  minusLicense(type: string) {
    const currentValue = Number(this.requestLicenseForm.get(type).value);
    if (currentValue) {
      const newValue = currentValue - 1;
      this.requestLicenseForm.patchValue({ [type]: newValue });
    }
  }

  plusLicense(type: string) {
    const currentValue = Number(this.requestLicenseForm.get(type).value);
    const newValue = currentValue + 1;
    this.requestLicenseForm.patchValue({ [type]: newValue });
  }

  protected readonly PRIVACY_TEXT = PRIVACY_TEXT;
}
