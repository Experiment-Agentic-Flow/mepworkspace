import { CompanyDetails, CompanyLogoDetails } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DxFileUploaderModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, filter, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-company-details',
  templateUrl: './company-details.component.html',
  styleUrls: ['./company-details.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedLegacyUiModule,
    DxFileUploaderModule,
  ],
})
export class CompanyDetailsComponent implements OnDestroy, AfterViewInit {
  selectedCountry: { code: string; name: string } = null;
  companyDetailsForm: FormGroup;

  @ViewChild('companyNameInput') companyNameInput: ElementRef<HTMLInputElement>;

  isCompanyDropActive = false;
  // Allowed extensions array used both for DevExtreme validation and constructing the accept attribute
  allowedFileExtensions = ['.png', '.jpeg', '.jpg'];
  acceptedFileExtensions = this.allowedFileExtensions.join(', ');
  maxFileSize = 10 * 1024 * 1024; // 10 MB
  imageSource = '';
  textVisible = true;

  companyDetailsModel: CompanyDetails;
  private uploadedFile: File | null = null;

  private transloco = inject(TranslocoService);
  private applicationSettingsApi = inject(ApplicationSettingsApi);

  constructor() {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);
    this.initForm();

    effect(() => {
      this.companyDetailsModel = this.applicationSettingsApi.companyDetails();
      this.patchForm();
      if (this.uploadedFile !== null) {
        this.setUploadedLogoPreview(this.uploadedFile!);
        this.uploadedFile = null;
      }
    });

    this.companyDetailsForm.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(() => this.companyDetailsForm.dirty && this.companyDetailsForm.valid),
        switchMap(async () => {
          const formValue = this.companyDetailsForm.getRawValue() as CompanyDetails & {
            companyLogoDetails: CompanyLogoDetails;
          };
          const { companyLogoDetails, ...detailsWithoutLogo } = formValue;

          // Trim top-level string fields (excluding nested object)
          const trimmedTopLevelCompanyDetails = Object.entries(detailsWithoutLogo).reduce((acc, [key, value]) => {
            acc[key] = typeof value === 'string' ? value.trim() : value;
            return acc;
          }, {} as CompanyDetails);

          let logoDetails: CompanyLogoDetails | null = null;
          if (companyLogoDetails || this.uploadedFile) {
            const spaceId = companyLogoDetails?.spaceId;
            const folderId = companyLogoDetails?.folderId;
            const fileId = companyLogoDetails?.fileId;

            logoDetails = {
              spaceId,
              folderId,
              fileId,
            };

            // Convert File to base64 if present
            if (this.uploadedFile) {
              const base64Content = await this.convertFileToBase64(this.uploadedFile);
              logoDetails.fileContent = base64Content;
              logoDetails.fileName = this.uploadedFile.name;
            }
          }

          return {
            ...trimmedTopLevelCompanyDetails,
            tenant: this.applicationSettingsApi.applicationSettings().tenant,
            companyLogoDetails: logoDetails,
          } as CompanyDetails;
        }),
        tap((companyDetails) => {
          this.companyDetailsModel = companyDetails;
          this.companyDetailsForm.markAsPristine();
        }),
        takeUntilDestroyed()
      )
      .subscribe((companyDetails) => {
        this.applicationSettingsApi.saveCompanyDetails(companyDetails);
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
      companyLogoDetails: new FormGroup({
        spaceId: new FormControl(''),
        folderId: new FormControl(''),
        fileId: new FormControl(''),
      }),
    });
  }

  patchForm() {
    if (!this.companyDetailsModel) {
      return;
    }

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

    if (this.companyDetailsModel.companyLogoDetails) {
      this.companyDetailsForm.get('companyLogoDetails')?.patchValue({
        spaceId: this.companyDetailsModel.companyLogoDetails.spaceId,
        folderId: this.companyDetailsModel.companyLogoDetails.folderId,
        fileId: this.companyDetailsModel.companyLogoDetails.fileId,
      });
    } else {
      this.companyDetailsForm.get('companyLogoDetails')?.reset({ spaceId: '', folderId: '', fileId: '' });
    }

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

  onCompanyDropZoneEnter = (e: any) => {
    if (e.dropZoneElement?.id === 'company-files-dropzone') {
      this.isCompanyDropActive = true;
    }
  };

  onCompanyDropZoneLeave = (e: any) => {
    if (e.dropZoneElement?.id === 'company-files-dropzone') {
      this.isCompanyDropActive = false;
    }
  };

  uploadCompanyLogo = async (file: File) => {
    // Store the file for upload
    this.uploadedFile = file;

    // Reset fileId ('') while keeping spaceId and folderId if they exist
    this.companyDetailsForm.get('companyLogoDetails.fileId')?.setValue('');
    this.companyDetailsForm.get('companyLogoDetails')?.markAsDirty();
    this.companyDetailsForm.markAsDirty();
  };

  private convertFileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove the data:image/...;base64, prefix
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.readAsDataURL(file);
    });
  }

  private setUploadedLogoPreview(file: File): void {
    const fileReader = new FileReader();
    fileReader.onload = () => {
      this.isCompanyDropActive = false;
      this.imageSource = fileReader.result as string;
    };
    fileReader.readAsDataURL(file);
    this.textVisible = false;
  }

  ngOnDestroy(): void {
    this.companyDetailsForm.reset();
    this.selectedCountry = null;
    this.uploadedFile = null;
  }
}
