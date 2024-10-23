import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { PHONE_NUMBER_PATTERN, RequestLicense } from '@hcworkspace/vendorweb3d/request-license/model';
import { Subject, takeUntil } from 'rxjs';
import { RequestLicenseService } from '../../services/request-license.service';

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
  privacyNoticeLink =
    'https://www.trimble.com/en/our-commitment/responsible-business/data-privacy-and-security/data-privacy-center/privacy-notice';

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

  get numberOfProcurementLicenses(): FormControl {
    return this.requestLicenseForm.get('numberOfProcurementLicenses') as FormControl;
  }
  get numberOfVdcLicenses(): FormControl {
    return this.requestLicenseForm.get('numberOfVdcLicenses') as FormControl;
  }

  constructor(
    private authFacade: MepAuthenticateFacade,
    private formBuilder: FormBuilder,
    private requestLicenseService: RequestLicenseService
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
      firstName: ['', [Validators.required, Validators.maxLength(128)]],
      lastName: ['', [Validators.required, Validators.maxLength(128)]],
      email: ['', [Validators.required, Validators.maxLength(128), Validators.email]],
      companyName: ['', [Validators.required, Validators.maxLength(128)]],
      companyAddress: ['', [Validators.required, Validators.maxLength(256)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(PHONE_NUMBER_PATTERN)]],
      numberOfProcurementLicenses: [0],
      numberOfVdcLicenses: [0],
    });
  }

  onSubmit() {
    this.formSubmitAction = true;
    if (
      !this.requestLicenseForm.invalid &&
      (this.numberOfProcurementLicenses.value > 0 || this.numberOfVdcLicenses.value > 0)
    ) {
      const { firstName, lastName, email, ...rest } = this.requestLicenseForm.value;
      const payload: RequestLicense = { ...rest };
      this.requestLicenseService.requestLicense(payload).subscribe(() => {
        this.requestLicenseForm.reset();
        this.formSubmitted.emit(true);
      });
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
