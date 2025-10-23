import { CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-company-details',
  templateUrl: './company-details.component.html',
  styleUrls: ['./company-details.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslocoModule, SharedLegacyUiModule],
})
export class CompanyDetailsComponent implements OnDestroy,AfterViewInit {
  selectedCountry: { code: string; name: string } = null;
  companyDetailsForm: FormGroup;

  @ViewChild('companyNameInput') companyNameInput: ElementRef<HTMLInputElement>;

  companyDetailsModel: CompanyDetails;

  constructor(
    private transloco: TranslocoService,
    private applicationSettingsApi: ApplicationSettingsApi
  ) {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);
    this.initForm();

    effect(() => {
      this.companyDetailsModel = this.applicationSettingsApi.companyDetails();
      this.patchForm();

    });

    this.companyDetailsForm.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((formValue) => {
        if (this.companyDetailsForm.dirty && this.companyDetailsForm.valid) {
          // Trim all string values before saving
          const trimmedValues = Object.entries(formValue as CompanyDetails).reduce((acc, [key, value]) => {
            acc[key] = value?.trim();
            return acc;
          }, {} as CompanyDetails);

          this.companyDetailsModel = { ...trimmedValues };
          this.companyDetailsModel.tenant = this.applicationSettingsApi.applicationSettings().tenant;
          this.companyDetailsForm.markAsPristine();
          this.applicationSettingsApi.saveCompanyDetails(this.companyDetailsModel);
        }
      });
  }

  ngAfterViewInit(): void {
   this.focusCompanyInput();
  }

  initForm() {
    this.companyDetailsForm = new FormGroup({
      id: new FormControl(''),
      tenant: new FormControl(''),
      companyName: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      addressLine1: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      addressLine2: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      city: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      stateProvince: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      postalCode: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
      country: new FormControl('', [this.whitespaceValidator, Validators.maxLength(128)]),
    });
  }

  patchForm() {
    this.companyDetailsForm.patchValue({
      id: this.companyDetailsModel.id,
      companyName: this.companyDetailsModel.companyName,
      addressLine1: this.companyDetailsModel.addressLine1,
      addressLine2: this.companyDetailsModel.addressLine2,
      city: this.companyDetailsModel.city,
      stateProvince: this.companyDetailsModel.stateProvince,
      postalCode: this.companyDetailsModel.postalCode,
      country: this.companyDetailsModel.country,
    });

    if (Object.keys(this.transloco.translateObject('countries')).includes(this.companyDetailsModel.country)) {
      this.selectedCountry = {
        code: this.companyDetailsModel.country,
        name: this.transloco.translate('countries.' + this.companyDetailsModel.country),
      };
    } else {
      this.selectedCountry = null;
    }
  }

  get showWarningForInvalidCompanyName() {
    return this.companyDetailsForm.controls.companyName.invalid && this.companyDetailsForm.controls.companyName.dirty;
  }

  whitespaceValidator(control: AbstractControl) {
    const isWhitespace =
      control && control.value && control.value != null && control.value.toString().trim().length === 0;

    return isWhitespace ? { whitespace: true } : null;
  }

  onCountryChange(countryCode: string) {
    if (Object.keys(this.transloco.translateObject('countries')).includes(countryCode)) {
      this.selectedCountry = {
        code: countryCode,
        name: this.transloco.translate('countries.' + countryCode),
      };
      this.companyDetailsForm.controls.country.setValue(countryCode);
      this.companyDetailsForm.controls.country.markAsDirty();
    } else {
      this.selectedCountry = null;
    }
  }

  private focusCompanyInput() {
    setTimeout(() => {
      if (this.companyNameInput?.nativeElement) {
        this.companyNameInput.nativeElement.focus();
      }
    }, 50);
  }

  ngOnDestroy(): void {
    this.companyDetailsForm.reset();
    this.selectedCountry = null;
  }
}
