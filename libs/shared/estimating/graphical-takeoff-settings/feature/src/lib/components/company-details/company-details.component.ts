import { CompanyDetails, CompanyLogoDetails } from '@hcworkspace/shared/application-settings/model';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
} from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { DxFileUploaderModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged, filter, map, Observable, of, switchMap, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-company-details',
  templateUrl: './company-details.component.html',
  styleUrls: ['./company-details.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslocoModule,
    SharedLegacyUiModule,
    DxFileUploaderModule,
    SharedUserInterfaceMepSpinnerModule,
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
  private uploadedFile: File | null = null;

  readonly hasLogo = computed(() => {
    const details = this.applicationSettingsApi.companyDetails();
    return !!(details?.companyLogoDetails?.fileContent && details?.companyLogoDetails?.mimeType);
  });

  readonly isLoadingCompanyDetails = computed(() => {
    const hasData = !!this.applicationSettingsApi.companyDetails()?.id;
    const isLoaded = this.applicationSettingsApi.isCompanyDetailsLoaded();
    return !hasData && !isLoaded;
  });

  isUploadingLogo = false;

  private transloco = inject(TranslocoService);
  private applicationSettingsApi = inject(ApplicationSettingsApi);
  private sanitizer = inject(DomSanitizer);

  constructor() {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);
    this.initForm();

    effect(() => {
      this.companyDetailsModel = this.applicationSettingsApi.companyDetails();
      if (!this.companyDetailsForm.dirty) {
        this.patchForm();
      }

      if (this.companyDetailsModel) {
        if (!this.companyDetailsForm.dirty) {
          this.patchForm();
        }

        //const error = this.applicationSettingsApi.companyDetailsError();
        if (this.hasLogo()) {
          this.setCompanyLogoPreview(
            this.companyDetailsModel.companyLogoDetails.fileContent,
            this.companyDetailsModel.companyLogoDetails.mimeType
          );
        }

        // Turn off spinner after data is loaded
        this.isUploadingLogo = false;        
      }
    });

    this.companyDetailsForm.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        filter(() => this.companyDetailsForm.dirty && this.companyDetailsForm.valid),
        switchMap(() => this.prepareCompanyDetailsForSave()),
        tap((companyDetails) => {
          this.companyDetailsModel = companyDetails;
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
        fileContent: new FormControl(''),
        fileName: new FormControl(''),
        mimeType: new FormControl(''),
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

    if (companyLogoBase64 && companyLogoMimeType && allowedMimeTypes.includes(companyLogoMimeType)) {
      const dataUrl = `data:${companyLogoMimeType};base64,${companyLogoBase64}`;
      this.imageSource = this.sanitizer.bypassSecurityTrustUrl(dataUrl);
    } else {
      this.imageSource = '';
      console.warn('Invalid or unsupported logo MIME type:', companyLogoMimeType);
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
    // Store the file for upload
    this.uploadedFile = file;
    this.isUploadingLogo = true;
    this.imageSource = '';

    // Reset fileId ('') while keeping spaceId and folderId if they exist
    this.companyDetailsForm.get('companyLogoDetails.fileId')?.setValue('');
    this.companyDetailsForm.get('companyLogoDetails')?.markAsDirty();
    this.companyDetailsForm.markAsDirty();
  };

  private prepareCompanyDetailsForSave(): Observable<CompanyDetails> {
    const formValue = this.companyDetailsForm.getRawValue();
    const { companyLogoDetails, ...detailsWithoutLogo } = formValue;

    const trimmedTopLevelCompanyDetails = this.trimStringFields(detailsWithoutLogo);

    return this.prepareLogoDetails(companyLogoDetails).pipe(
      map((logoDetails) => ({
        ...trimmedTopLevelCompanyDetails,
        tenant: this.applicationSettingsApi.applicationSettings().tenant,
        companyLogoDetails: logoDetails,
      }))
    );
  }

  private trimStringFields(details: Partial<CompanyDetails>): CompanyDetails {
    return Object.entries(details).reduce((acc, [key, value]) => {
      acc[key] = typeof value === 'string' ? value.trim() : value;
      return acc;
    }, {} as CompanyDetails);
  }

  private prepareLogoDetails(companyLogoDetails: CompanyLogoDetails): Observable<CompanyLogoDetails | null> {
    const logoDetails: CompanyLogoDetails = {
      spaceId: companyLogoDetails?.spaceId,
      folderId: companyLogoDetails?.folderId,
      fileId: companyLogoDetails?.fileId,
      fileContent: companyLogoDetails?.fileContent,
      fileName: companyLogoDetails?.fileName,
      mimeType: companyLogoDetails?.mimeType,
    };

    // Convert File to base64 if present
    if (this.uploadedFile) {
      return this.convertFileToBase64(this.uploadedFile).pipe(
        map((base64Content) => ({
          ...logoDetails,
          fileContent: base64Content,
          fileName: this.uploadedFile.name,
          mimeType: this.uploadedFile.type,
        })),
        tap(() => {
          this.uploadedFile = null;
        })
      );
    }

    return of(logoDetails);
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
    this.uploadedFile = null;
  }
}
