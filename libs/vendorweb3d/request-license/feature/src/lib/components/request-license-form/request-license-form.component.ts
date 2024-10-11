import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PHONE_NUMBER_PATTERN } from '@hcworkspace/vendorweb3d/request-license/model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-request-license-form',
  templateUrl: './request-license-form.component.html',
  styleUrl: './request-license-form.component.scss',
})
export class RequestLicenseFormComponent {
  @Output() formSubmitted = new EventEmitter<boolean>();
  private readonly unsubscribe$ = new Subject<void>();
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
    this.authFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((data) => {
      if (data) {
        const email = data.email;
        const name = data.name;
        const [firstName, lastName] = name.split(' ');
        this.requestLicenseForm.patchValue({ email: email, firstName: firstName, lastName: lastName });
      }
    });
  }

  setupForm(): void {
    this.requestLicenseForm = this.formBuilder.group({
      firstName: ['', [Validators.required, Validators.maxLength(255)]],
      lastName: ['', [Validators.required, Validators.maxLength(255)]],
      email: ['', [Validators.required, Validators.maxLength(255), Validators.email]],
      companyName: ['', [Validators.required, Validators.maxLength(255)]],
      companyAddress: ['', [Validators.required, Validators.maxLength(512)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(PHONE_NUMBER_PATTERN)]],
      procurementLicense: [0],
      vdcLicense: [0],
    });
  }

  onSubmit() {
    this.formSubmitAction = true;
    if (!this.requestLicenseForm.invalid && (this.procurementLicense.value > 0 || this.vdcLicense.value > 0)) {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
