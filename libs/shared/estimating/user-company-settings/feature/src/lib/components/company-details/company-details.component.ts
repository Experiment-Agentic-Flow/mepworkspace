import { CompanyDetails, CompanyLogoDetails } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DxFileUploaderModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, filter, map, Observable, of, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'mep-company-details',
  templateUrl: './company-details.component.html',
  styleUrls: ['./company-details.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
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
  companyDetailsForm: FormGroup<{
    id: FormControl<string>;
    tenant: FormControl<string>;
    companyName: FormControl<string>;
    addressLine1: FormControl<string>;
    addressLine2: FormControl<string>;
    city: FormControl<string>;
    stateProvince: FormControl<string>;
    postalCode: FormControl<string>;
    country: FormControl<string>;
    companyLogoDetails: FormGroup<{
      spaceId: FormControl<string>;
      folderId: FormControl<string>;
      fileId: FormControl<string>;
      fileContent: FormControl<string>;
      fileName: FormControl<string>;
      mimeType: FormControl<string>;
    }>;
  }>;

  @ViewChild('companyNameInput') companyNameInput: ElementRef<HTMLInputElement>;

  isCompanyDropActive = false;
  // Allowed extensions array used both for DevExtreme validation and constructing the accept attribute
  allowedFileExtensions = ['.png', '.jpeg', '.jpg'];
  acceptedFileExtensions = this.allowedFileExtensions.join(', ');

  maxFileSize = 5 * 1024 * 1024; // 5 MB
  readonly SPINNER_SIZE = '96px';
  imageSource: SafeUrl | string = '';
  companyDetailsModel: CompanyDetails;

  readonly hasLogo = computed(() => {
    const details = this.applicationSettingsApi.companyDetails();
    return !!(details?.companyLogoDetails?.fileContent && details?.companyLogoDetails?.mimeType);
  });

  readonly isLoadingCompanyDetails = computed(() => {
    if (this.hasCompanyDetailsError()) {
      return false;
    }
    const hasData = !!this.applicationSettingsApi.companyDetails()?.id;
    const isLoaded = this.applicationSettingsApi.isCompanyDetailsLoaded();

    return !hasData && !isLoaded;
  });

  readonly hasCompanyDetailsError = computed(() => {
    return !!this.applicationSettingsApi.companyDetailsError();
  });

  isUploadingLogo = false;

  private transloco = inject(TranslocoService);
  private applicationSettingsApi = inject(ApplicationSettingsApi);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  constructor() {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);
    this.initForm();

    effect(() => {
      if (this.hasCompanyDetailsError()) {
        this.patchForm();
        this.companyDetailsForm.markAsPristine();
      }
    });

    effect(() => {
      this.companyDetailsModel = this.applicationSettingsApi.companyDetails();

      if (this.companyDetailsModel) {
        if (!this.companyDetailsForm.dirty) {
          this.patchForm();
        } else {
          // Even when form is dirty, update the logo IDs from the server response
          // This ensures spaceId, folderId, and fileId are always synced after save
          if (this.companyDetailsModel.companyLogoDetails) {
            const currentLogoDetails = this.companyDetailsForm.get('companyLogoDetails')?.value;
            // Only update IDs if they changed (server returned new values)
            if (
              currentLogoDetails?.spaceId !== this.companyDetailsModel.companyLogoDetails.spaceId ||
              currentLogoDetails?.folderId !== this.companyDetailsModel.companyLogoDetails.folderId ||
              currentLogoDetails?.fileId !== this.companyDetailsModel.companyLogoDetails.fileId
            ) {
              this.companyDetailsForm
                .get('companyLogoDetails.spaceId')
                ?.setValue(this.companyDetailsModel.companyLogoDetails.spaceId, { emitEvent: false });
              this.companyDetailsForm
                .get('companyLogoDetails.folderId')
                ?.setValue(this.companyDetailsModel.companyLogoDetails.folderId, { emitEvent: false });
              this.companyDetailsForm
                .get('companyLogoDetails.fileId')
                ?.setValue(this.companyDetailsModel.companyLogoDetails.fileId, { emitEvent: false });
            }
          }
        }

        if (this.hasLogo()) {
          this.setCompanyLogoPreview(
            this.companyDetailsModel.companyLogoDetails.fileContent,
            this.companyDetailsModel.companyLogoDetails.mimeType
          );
        }

        // Turn off spinner after data is loaded
        this.isUploadingLogo = false;
      }

      // Turn off spinner if there's an error
      if (this.hasCompanyDetailsError()) {
        this.isUploadingLogo = false;
      }
    });

    this.companyDetailsForm.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(() => this.companyDetailsForm.dirty && this.companyDetailsForm.valid),
        switchMap(() => this.prepareCompanyDetailsForSave()),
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
        fileContent: new FormControl(''),
        fileName: new FormControl(''),
        mimeType: new FormControl(''),
      }),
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

    if (this.companyDetailsModel.companyLogoDetails) {
      this.companyDetailsForm.get('companyLogoDetails')?.patchValue({
        spaceId: this.companyDetailsModel.companyLogoDetails.spaceId,
        folderId: this.companyDetailsModel.companyLogoDetails.folderId,
        fileId: this.companyDetailsModel.companyLogoDetails.fileId,
        fileContent: this.companyDetailsModel.companyLogoDetails.fileContent,
        fileName: this.companyDetailsModel.companyLogoDetails.fileName,
        mimeType: this.companyDetailsModel.companyLogoDetails.mimeType,
      });
    } else {
      this.companyDetailsForm
        .get('companyLogoDetails')
        ?.reset({ spaceId: '', folderId: '', fileId: '', fileContent: '', fileName: '', mimeType: '' });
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

  private setCompanyLogoPreview(companyLogoBase64: string, companyLogoMimeType: string): void {
    // Validate MIME type matches allowed extensions
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg'];

    if (!allowedMimeTypes.includes(companyLogoMimeType)) {
      console.warn('Invalid MIME type detected:', companyLogoMimeType);
      this.imageSource = '';
      return;
    }

    // Additional validation: Check base64 string format
    if (!this.isValidBase64Image(companyLogoBase64)) {
      console.warn('Invalid base64 image data');
      this.imageSource = '';
      return;
    }

    const dataUrl = `data:${companyLogoMimeType};base64,${companyLogoBase64}`;

    this.imageSource = this.sanitizer.bypassSecurityTrustUrl(dataUrl);
  }

  private isValidBase64Image(base64String: string): boolean {
    if (!base64String || typeof base64String !== 'string') {
      return false;
    }

    // Check for valid base64 characters only
    const base64Regex = /^[A-Za-z0-9+/=]+$/;
    return base64Regex.test(base64String);
  }

  private focusCompanyInput() {
    setTimeout(() => {
      if (this.companyNameInput?.nativeElement) {
        this.companyNameInput.nativeElement.focus();
      }
    }, 50);
  }

  onCompanyDropZoneEnter = (e: any) => {
    if (e.dropZoneElement?.id === 'companyFilesDropzone') {
      this.isCompanyDropActive = true;
    }
  };

  onCompanyDropZoneLeave = (e: any) => {
    if (e.dropZoneElement?.id === 'companyFilesDropzone') {
      this.isCompanyDropActive = false;
    }
  };

  uploadCompanyLogo = async (file: File) => {
    this.isUploadingLogo = true;
    this.imageSource = '';

    // Convert file to base64 and update form immediately
    this.convertFileToBase64(file)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (base64Content) => {
          // Update only the file content fields
          // IDs (spaceId, folderId, fileId) will be updated from server response in the effect
          this.companyDetailsForm.get('companyLogoDetails.fileContent')?.setValue(base64Content);
          this.companyDetailsForm.get('companyLogoDetails.fileName')?.setValue(file.name);
          this.companyDetailsForm.get('companyLogoDetails.mimeType')?.setValue(file.type);
          this.companyDetailsForm.get('companyLogoDetails')?.markAsDirty();
          this.companyDetailsForm.markAsDirty();
        },
        error: (error) => {
          console.error('Failed to convert file to base64:', error);
          this.isUploadingLogo = false;
        },
      });
  };

  private prepareCompanyDetailsForSave(): Observable<CompanyDetails> {
    const formValue = this.companyDetailsForm.getRawValue();
    const { companyLogoDetails, ...detailsWithoutLogo } = formValue;

    const trimmedTopLevelCompanyDetails = this.trimStringFields(detailsWithoutLogo);

    return of({
      ...trimmedTopLevelCompanyDetails,
      tenant: this.applicationSettingsApi.applicationSettings().tenant,
      companyLogoDetails: companyLogoDetails,
    });
  }

  private trimStringFields(details: Partial<CompanyDetails>): CompanyDetails {
    return Object.entries(details).reduce((acc, [key, value]) => {
      acc[key] = typeof value === 'string' ? value.trim() : value;
      return acc;
    }, {} as CompanyDetails);
  }

  private convertFileToBase64(file: File): Observable<string> {
    return new Observable<string>((observer) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove the data:image/...;base64, prefix
        const base64String = (reader.result as string).split(',')[1];
        observer.next(base64String);
        observer.complete();
      };
      reader.onerror = () => {
        observer.error(new Error('Failed to read file'));
      };
      reader.readAsDataURL(file);
    });
  }

  ngOnDestroy(): void {
    this.companyDetailsForm.reset();
    this.selectedCountry = null;
  }
}
