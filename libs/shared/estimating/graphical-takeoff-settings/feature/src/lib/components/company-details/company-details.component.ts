import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-company-details',
  templateUrl: './company-details.component.html',
  styleUrls: ['./company-details.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslocoModule, SharedLegacyUiModule],
})
export class CompanyDetailsComponent {
  selectedCountry: { code: string; name: string } = null;
  companyDetailsForm: FormGroup;
  @ViewChild('companyNameInput') companyNameInput: ElementRef<HTMLInputElement>;

  constructor(
    private transloco: TranslocoService,
    private formBuilder: FormBuilder
  ) {

    this.initForm();
    this.focusCompanyInput();
  }

  initForm() {
    this.companyDetailsForm = this.formBuilder.group({
      id: [],
      company: [],
      addressLine1: [],
      addressLine2: [],
      city: [],
      stateProvince: [],
      postalCode: [],
      country: [],
    });
  }

  public onCountryChange(countryCode: string) {
    if (Object.keys(this.transloco.translateObject('countries')).includes(countryCode)) {
      this.selectedCountry = {
        code: countryCode,
        name: this.transloco.translate('countries.' + countryCode),
      };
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
}
