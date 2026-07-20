import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyDetailsComponent } from './company-details.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockService } from 'ng-mocks';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Signal, signal, provideZoneChangeDetection } from '@angular/core';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { DomSanitizer } from '@angular/platform-browser';

validateDevExtremeLicense();

type MockFileReader = {
  readAsDataURL: jest.Mock;
  result: string | null;
  onload: (() => void) | null;
  onerror?: (() => void) | null;
};

describe('CompanyDetailsComponent', () => {
  let component: CompanyDetailsComponent;
  let fixture: ComponentFixture<CompanyDetailsComponent>;
  let applicationSettingsApi: ApplicationSettingsApi;

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  beforeEach(async () => {
    // Create a writable signal for companyDetails
    const companyDetailsSignal = signal({
      id: '1',
      tenant: 'tenant-1',
      companyName: 'Test Company',
      addressLine1: '123 Test St',
      addressLine2: '',
      city: 'Test City',
      stateProvince: 'Test State',
      postalCode: '12345',
    });

    applicationSettingsApi = MockService(ApplicationSettingsApi, {
      saveCompanyDetails: jest.fn(),
      loadCompanyDetails: jest.fn(),
      companyDetails: companyDetailsSignal,
      companyDetailsError: signal<Error | null>(null),
      isCompanyDetailsLoaded: signal(false),
      get applicationSettings(): Signal<ApplicationSettings> {
        return signal({ tenant: 'test-tenant' } as ApplicationSettings);
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        CompanyDetailsComponent,
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TranslocoService },
        { provide: ApplicationSettingsApi, useFactory: () => applicationSettingsApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should save company details when form changes with valid data', async () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');
      component.companyDetailsForm.patchValue({
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '1111',
        stateProvince: 'state-1',
        postalCode: '12345',
        city: 'Test City',
        tenant: 'tenant-1',
        country: 'US',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
          fileContent: 'file-content',
          fileName: 'logo.png',
          mimeType: 'image/png',
        },
      });

      component.companyDetailsForm.markAsDirty();

      jest.runAllTimers();
      await fixture.whenStable();

      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '1',
          companyName: 'Test Company',
          addressLine1: '123 Test St',
          addressLine2: '1111',
          stateProvince: 'state-1',
          postalCode: '12345',
          tenant: 'test-tenant',
          city: 'Test City',
          country: 'US',
          companyLogoDetails: {
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: 'file-content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        })
      );
    });

    it('should not save company details when form is invalid', () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');
      component.companyDetailsForm.patchValue({
        companyName: '   ',
      });

      component.companyDetailsForm.markAsDirty();
      jest.runAllTimers();

      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should not save company details when form is pristine', () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');

      component.companyDetailsForm.patchValue({
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        tenant: 'tenant-1',
      });

      component.companyDetailsForm.markAsPristine();

      jest.runAllTimers();

      expect(saveSpy).not.toHaveBeenCalled();
    });

    it('should save company details with empty companyLogoDetails when no logo file uploaded', async () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');

      // Patch form with empty companyLogoDetails (typical scenario)
      component.companyDetailsForm.patchValue({
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'US',
        // Empty logo details - user hasn't uploaded anything
        companyLogoDetails: {
          spaceId: '',
          folderId: '',
          fileId: '',
          fileContent: '',
          fileName: '',
          mimeType: '',
        },
      });

      component.companyDetailsForm.markAsDirty();

      jest.runAllTimers();
      await fixture.whenStable();

      // When form has empty strings and no file, it saves with empty strings
      // (NOT null, because the form object exists)
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Test Company',
          addressLine1: '123 Test St',
          city: 'Test City',
          tenant: 'test-tenant',
          companyLogoDetails: {
            spaceId: '',
            folderId: '',
            fileId: '',
            fileContent: '',
            fileName: '',
            mimeType: '',
          },
        })
      );
    });

    it('should dispatch patchForm method only when companyDetailsForm is not dirty', () => {
      const patchFormSpy = jest.spyOn(component, 'patchForm');
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;

      component.companyDetailsForm.markAsPristine();

      companyDetailsSignal.set({
        id: '123',
        tenant: 'test-tenant',
        companyName: 'Updated Company',
        addressLine1: '456 New St',
        addressLine2: '',
        city: 'New City',
        stateProvince: 'New State',
        postalCode: '54321',
      });

      fixture.detectChanges();

      expect(patchFormSpy).toHaveBeenCalled();
    });

    it('should not dispatch patchForm method when companyDetailsForm is updated', () => {
      const patchFormSpy = jest.spyOn(component, 'patchForm');
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;

      component.companyDetailsForm.markAsDirty();

      companyDetailsSignal.set({
        id: '123',
        tenant: 'test-tenant',
        companyName: 'Updated Company',
        addressLine1: '456 New St',
        addressLine2: '',
        city: 'New City',
        stateProvince: 'New State',
        postalCode: '54321',
      });

      fixture.detectChanges();

      expect(patchFormSpy).not.toHaveBeenCalled();
    });
  });

  it('should have the companyNameInput defined after component initialization', () => {
    expect(component.companyNameInput).toBeDefined();
  });

  it('should focus companyNameInput after component initialization', () => {
    const focusSpy = jest.spyOn(component.companyNameInput.nativeElement, 'focus');
    (component as any).focusCompanyInput();

    jest.runAllTimers();

    expect(focusSpy).toHaveBeenCalled();
  });

  it('should initialize the form with correct controls', () => {
    expect(component.companyDetailsForm.contains('id')).toBeTruthy();
    expect(component.companyDetailsForm.contains('companyName')).toBeTruthy();
    expect(component.companyDetailsForm.contains('addressLine1')).toBeTruthy();
    expect(component.companyDetailsForm.contains('addressLine2')).toBeTruthy();
    expect(component.companyDetailsForm.contains('city')).toBeTruthy();
    expect(component.companyDetailsForm.contains('stateProvince')).toBeTruthy();
    expect(component.companyDetailsForm.contains('postalCode')).toBeTruthy();
    expect(component.companyDetailsForm.contains('country')).toBeTruthy();
    expect(component.companyDetailsForm.contains('tenant')).toBeTruthy();
    expect(component.companyDetailsForm.contains('companyLogoDetails')).toBeTruthy();

    // Verify companyLogoDetails is a FormGroup with the correct nested controls
    const companyLogoDetailsGroup = component.companyDetailsForm.get('companyLogoDetails');
    expect(companyLogoDetailsGroup).toBeTruthy();
    expect(companyLogoDetailsGroup.get('spaceId')).toBeTruthy();
    expect(companyLogoDetailsGroup.get('folderId')).toBeTruthy();
    expect(companyLogoDetailsGroup.get('fileId')).toBeTruthy();
  });

  it('should set selectedCountry when onCountryChange is called with valid country code', () => {
    const mockTranslateService = TestBed.inject(TranslocoService);
    (
      jest.spyOn(mockTranslateService, 'translateObject') as unknown as jest.Mock<Record<string, string>>
    ).mockReturnValue({
      US: 'United States',
    });
    jest.spyOn(mockTranslateService, 'translate').mockReturnValue('United States');

    component.onCountryChange('US');

    expect(component.selectedCountry).toEqual({ code: 'US', name: 'United States' });
  });

  it('should set selectedCountry to null when onCountryChange is called with invalid country code', () => {
    const mockTranslateService = TestBed.inject(TranslocoService);
    (
      jest.spyOn(mockTranslateService, 'translateObject') as unknown as jest.Mock<Record<string, string>>
    ).mockReturnValue({
      US: 'United States',
    });

    component.onCountryChange('INVALID_CODE');

    expect(component.selectedCountry).toBeNull();
  });

  describe('showWarningForInvalidCompanyName', () => {
    it('should return false if companyName control is valid and dirty', () => {
      const control = component.companyDetailsForm.get('companyName');
      control.setValue('Valid Name');
      control.markAsDirty();
      control.updateValueAndValidity();
      expect(component.showWarningForInvalidCompanyName).toBe(false);
    });

    it('should return false if companyName control is invalid but not dirty', () => {
      const control = component.companyDetailsForm.get('companyName');
      control.setValue('   ');
      control.markAsPristine();
      control.updateValueAndValidity();
      expect(component.showWarningForInvalidCompanyName).toBe(false);
    });

    it('should return true if companyName control is invalid and dirty', () => {
      const control = component.companyDetailsForm.get('companyName');
      control.setValue('   ');
      control.markAsDirty();
      control.updateValueAndValidity();
      expect(component.showWarningForInvalidCompanyName).toBe(true);
    });

    it('should return false if companyName control is valid and not dirty', () => {
      const control = component.companyDetailsForm.get('companyName');
      control.setValue('Valid Name');
      control.markAsPristine();
      control.updateValueAndValidity();
      expect(component.showWarningForInvalidCompanyName).toBe(false);
    });
    it('should apply maxLength validation to form controls', () => {
      component.initForm();

      const tooLongValue = 'a'.repeat(129); // 129 chars exceeds maxLength(128)
      const validValue = 'a'.repeat(128); // 128 chars is valid

      // Test companyName
      component.companyDetailsForm.get('companyName').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('companyName').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('companyName').setValue(validValue);
      expect(component.companyDetailsForm.get('companyName').errors).toBeNull();

      // Test addressLine1
      component.companyDetailsForm.get('addressLine1').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('addressLine1').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('addressLine1').setValue(validValue);
      expect(component.companyDetailsForm.get('addressLine1').errors).toBeNull();

      // Test addressLine2
      component.companyDetailsForm.get('addressLine2').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('addressLine2').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('addressLine2').setValue(validValue);
      expect(component.companyDetailsForm.get('addressLine2').errors).toBeNull();

      // Test city
      component.companyDetailsForm.get('city').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('city').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('city').setValue(validValue);
      expect(component.companyDetailsForm.get('city').errors).toBeNull();

      // Test stateProvince
      component.companyDetailsForm.get('stateProvince').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('stateProvince').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('stateProvince').setValue(validValue);
      expect(component.companyDetailsForm.get('stateProvince').errors).toBeNull();

      // Test postalCode
      component.companyDetailsForm.get('postalCode').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('postalCode').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('postalCode').setValue(validValue);
      expect(component.companyDetailsForm.get('postalCode').errors).toBeNull();

      // Test country
      component.companyDetailsForm.get('country').setValue(tooLongValue);
      expect(component.companyDetailsForm.get('country').errors).toEqual({
        maxlength: { requiredLength: 128, actualLength: 129 },
      });
      component.companyDetailsForm.get('country').setValue(validValue);
      expect(component.companyDetailsForm.get('country').errors).toBeNull();
    });
  });
  describe('ngOnDestroy', () => {
    it('should reset the form and selectCountry when component is destroyed', () => {
      const resetSpy = jest.spyOn(component.companyDetailsForm, 'reset');

      component.ngOnDestroy();

      expect(resetSpy).toHaveBeenCalled();
      expect(component.selectedCountry).toBeNull();
    });
  });

  describe('isValidBase64Image', () => {
    it('should return false when called with a falsy value', () => {
      expect((component as any).isValidBase64Image(null)).toBe(false);
      expect((component as any).isValidBase64Image('')).toBe(false);
    });
  });

  describe('patchForm', () => {
    it('should patch form values from companyDetailsModel', () => {
      const mockCompanyDetails = {
        id: '123',
        companyName: 'Test Company',
        addressLine1: '123 Main St',
        addressLine2: 'Suite 456',
        tenant: 'tenant-1',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'US',
      };
      const patchValueSpy = jest.spyOn(component.companyDetailsForm, 'patchValue');
      component.companyDetailsModel = mockCompanyDetails;

      component.patchForm();
      expect(patchValueSpy).toHaveBeenCalledWith({
        id: '123',
        companyName: 'Test Company',
        addressLine1: '123 Main St',
        addressLine2: 'Suite 456',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'US',
      });
    });

    it('should set selectedCountry when country code exists in translated countries', () => {
      const mockTranslateService = TestBed.inject(TranslocoService);
      (
        jest.spyOn(mockTranslateService, 'translateObject') as unknown as jest.Mock<Record<string, string>>
      ).mockReturnValue({ US: 'United States' });
      jest.spyOn(mockTranslateService, 'translate').mockReturnValue('United States');
      (component as any).companyDetailsModel = {
        id: '123',
        country: 'US',
      };

      component.patchForm();
      expect(component.selectedCountry).toEqual({
        code: 'US',
        name: 'United States',
      });
    });

    it('should set selectedCountry to null when country code does not exist in translated countries', () => {
      const mockTranslateService = TestBed.inject(TranslocoService);
      (
        jest.spyOn(mockTranslateService, 'translateObject') as unknown as jest.Mock<Record<string, string>>
      ).mockReturnValue({ CA: 'Canada', UK: 'United Kingdom' });

      (component as any).companyDetailsModel = {
        id: '123',
        country: 'XYZ',
      };

      component.patchForm();
      expect(component.selectedCountry).toBeNull();
    });

    it('should patch companyLogoDetails when present in companyDetailsModel', () => {
      const mockCompanyDetails = {
        id: '123',
        companyName: 'Test Company',
        addressLine1: '123 Main St',
        tenant: 'tenant-1',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'US',
        companyLogoDetails: {
          spaceId: 'space-abc',
          folderId: 'folder-def',
          fileId: 'file-ghi',
        },
      };
      const patchValueSpy = jest.spyOn(component.companyDetailsForm.get('companyLogoDetails'), 'patchValue');
      component.companyDetailsModel = mockCompanyDetails;

      component.patchForm();

      expect(patchValueSpy).toHaveBeenCalledWith({
        spaceId: 'space-abc',
        folderId: 'folder-def',
        fileId: 'file-ghi',
      });
    });

    it('should reset companyLogoDetails when not present in companyDetailsModel', () => {
      const mockCompanyDetails = {
        id: '123',
        companyName: 'Test Company',
        addressLine1: '123 Main St',
        tenant: 'tenant-1',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'US',
      };
      const resetSpy = jest.spyOn(component.companyDetailsForm.get('companyLogoDetails'), 'reset');
      component.companyDetailsModel = mockCompanyDetails;

      component.patchForm();

      expect(resetSpy).toHaveBeenCalledWith({
        spaceId: '',
        folderId: '',
        fileId: '',
        fileContent: '',
        fileName: '',
        mimeType: '',
      });
    });

    describe('syncing logo IDs from server response when form is dirty', () => {
      it('should update logo IDs when server returns new spaceId, folderId, and fileId', () => {
        // Arrange: Set up form as dirty with empty IDs
        component.companyDetailsForm.patchValue({
          companyName: 'Test Company',
          companyLogoDetails: {
            spaceId: '',
            folderId: '',
            fileId: '',
            fileContent: 'base64content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        });
        component.companyDetailsForm.markAsDirty();

        const spaceIdControl = component.companyDetailsForm.get('companyLogoDetails.spaceId');
        const folderIdControl = component.companyDetailsForm.get('companyLogoDetails.folderId');
        const fileIdControl = component.companyDetailsForm.get('companyLogoDetails.fileId');
        const spaceIdSpy = jest.spyOn(spaceIdControl, 'setValue');
        const folderIdSpy = jest.spyOn(folderIdControl, 'setValue');
        const fileIdSpy = jest.spyOn(fileIdControl, 'setValue');

        // Act: Update the companyDetailsModel signal with server response
        const mockCompanyDetailsWithIds = {
          id: '123',
          companyName: 'Test Company',
          addressLine1: '123 Main St',
          tenant: 'tenant-1',
          city: 'Test City',
          stateProvince: 'Test State',
          postalCode: '12345',
          country: 'US',
          companyLogoDetails: {
            spaceId: 'space-server-123',
            folderId: 'folder-server-456',
            fileId: 'file-server-789',
            fileContent: 'base64content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        };
        const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
        companyDetailsSignal.set(mockCompanyDetailsWithIds);
        fixture.detectChanges();

        // Assert: Verify IDs were updated with emitEvent: false
        expect(spaceIdSpy).toHaveBeenCalledWith('space-server-123', { emitEvent: false });
        expect(folderIdSpy).toHaveBeenCalledWith('folder-server-456', { emitEvent: false });
        expect(fileIdSpy).toHaveBeenCalledWith('file-server-789', { emitEvent: false });
      });

      it('should not update logo IDs when they already match server values', () => {
        // Arrange: Set up form as dirty with IDs already matching server
        component.companyDetailsForm.patchValue({
          companyName: 'Test Company',
          companyLogoDetails: {
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: 'base64content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        });
        component.companyDetailsForm.markAsDirty();

        const spaceIdControl = component.companyDetailsForm.get('companyLogoDetails.spaceId');
        const folderIdControl = component.companyDetailsForm.get('companyLogoDetails.folderId');
        const fileIdControl = component.companyDetailsForm.get('companyLogoDetails.fileId');
        const spaceIdSpy = jest.spyOn(spaceIdControl, 'setValue');
        const folderIdSpy = jest.spyOn(folderIdControl, 'setValue');
        const fileIdSpy = jest.spyOn(fileIdControl, 'setValue');

        // Act: Update with same IDs
        const mockCompanyDetails = {
          id: '123',
          companyName: 'Test Company',
          addressLine1: '123 Main St',
          tenant: 'tenant-1',
          city: 'Test City',
          stateProvince: 'Test State',
          postalCode: '12345',
          country: 'US',
          companyLogoDetails: {
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: 'base64content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        };
        const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
        companyDetailsSignal.set(mockCompanyDetails);
        fixture.detectChanges();

        // Assert: Verify IDs were not updated since they match
        expect(spaceIdSpy).not.toHaveBeenCalled();
        expect(folderIdSpy).not.toHaveBeenCalled();
        expect(fileIdSpy).not.toHaveBeenCalled();
      });

      it('should not update logo IDs when companyLogoDetails is null in server response', () => {
        // Arrange: Set up form as dirty
        component.companyDetailsForm.patchValue({
          companyName: 'Test Company',
          companyLogoDetails: {
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: 'base64content',
            fileName: 'logo.png',
            mimeType: 'image/png',
          },
        });
        component.companyDetailsForm.markAsDirty();

        const spaceIdControl = component.companyDetailsForm.get('companyLogoDetails.spaceId');
        const spaceIdSpy = jest.spyOn(spaceIdControl, 'setValue');

        // Act: Server response without logo details
        const mockCompanyDetails = {
          id: '123',
          companyName: 'Test Company',
          addressLine1: '123 Main St',
          tenant: 'tenant-1',
          city: 'Test City',
          stateProvince: 'Test State',
          postalCode: '12345',
          country: 'US',
          companyLogoDetails: null,
        };
        const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
        companyDetailsSignal.set(mockCompanyDetails);
        fixture.detectChanges();

        // Assert: IDs should not be updated
        expect(spaceIdSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('whitespaceValidator', () => {
    it.each([
      { description: 'valid input with non-whitespace characters', value: 'Valid Text', expected: null },
      { description: 'input with only whitespace', value: '   ', expected: { whitespace: true } },
      { description: 'empty string', value: '', expected: null },
      { description: 'null value', value: null, expected: null },
    ])('should handle $description correctly', ({ value, expected }) => {
      const control = component.companyDetailsForm.get('companyName');
      control.setValue(value);
      const result = component.whitespaceValidator(control);
      expect(result).toEqual(expected);
    });
  });

  describe('CompanyDropZone', () => {
    it('should set isCompanyDropActive to true when entering the company dropzone', () => {
      const mockEvent = {
        dropZoneElement: { id: 'companyFilesDropzone' },
      };

      component.isCompanyDropActive = false;
      component.onCompanyDropZoneEnter(mockEvent);

      expect(component.isCompanyDropActive).toBe(true);
    });

    it('should not set isCompanyDropActive when entering a different dropzone', () => {
      const mockEvent = {
        dropZoneElement: { id: 'other-dropzone' },
      };

      component.isCompanyDropActive = false;
      component.onCompanyDropZoneEnter(mockEvent);

      expect(component.isCompanyDropActive).toBe(false);
    });

    it('should set isCompanyDropActive to false when leaving the company dropzone', () => {
      const mockEvent = {
        dropZoneElement: { id: 'companyFilesDropzone' },
      };

      component.isCompanyDropActive = true;
      component.onCompanyDropZoneLeave(mockEvent);

      expect(component.isCompanyDropActive).toBe(false);
    });

    it('should not change isCompanyDropActive when leaving a different dropzone', () => {
      const mockEvent = {
        dropZoneElement: { id: 'other-dropzone' },
      };

      component.isCompanyDropActive = true;
      component.onCompanyDropZoneLeave(mockEvent);

      expect(component.isCompanyDropActive).toBe(true);
    });
  });

  describe('setCompanyLogoPreview', () => {
    it('should sanitize the image URL when setting logo preview from companyDetails signal', () => {
      const mockBase64Content = 'mockBase64String';
      const mockMimeType = 'image/png';
      const mockDataUrl = `data:${mockMimeType};base64,${mockBase64Content}`;

      // Get the DomSanitizer instance
      const sanitizer = TestBed.inject(DomSanitizer);
      const bypassSecuritySpy = jest.spyOn(sanitizer, 'bypassSecurityTrustUrl');

      component.imageSource = '';

      // Trigger the effect by setting companyDetails with logo data
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
          fileContent: mockBase64Content,
          fileName: 'test-logo.png',
          mimeType: mockMimeType,
        },
      });

      fixture.detectChanges();

      // Verify bypassSecurityTrustUrl was called with the correct data URL
      expect(bypassSecuritySpy).toHaveBeenCalledWith(mockDataUrl);
      expect(component.imageSource).toBeTruthy();
      expect(component.imageSource).toBe(bypassSecuritySpy.mock.results[0].value);
    });

    it('should not set imageSource when MIME type is invalid', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const mockBase64Content = 'mockBase64String';
      const invalidMimeType = 'application/pdf'; // Not an allowed image type

      component.imageSource = 'existing-image';

      // Trigger the effect with invalid MIME type
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
          fileContent: mockBase64Content,
          fileName: 'test-file.pdf',
          mimeType: invalidMimeType,
        },
      });

      fixture.detectChanges();

      // Verify imageSource is cleared when MIME type is invalid
      expect(component.imageSource).toBe('');
      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid MIME type detected:', invalidMimeType);
      consoleWarnSpy.mockRestore();
    });

    it('should not set imageSource when base64 content has invalid characters', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const invalidBase64Content = 'invalid!@#$%base64'; // Contains invalid base64 characters
      const validMimeType = 'image/png';

      component.imageSource = 'existing-image';

      // Trigger the effect with invalid base64 content
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
          fileContent: invalidBase64Content,
          fileName: 'test-logo.png',
          mimeType: validMimeType,
        },
      });

      fixture.detectChanges();

      // Verify imageSource is cleared when base64 content is invalid
      expect(component.imageSource).toBe('');
      expect(consoleWarnSpy).toHaveBeenCalledWith('Invalid base64 image data');
      consoleWarnSpy.mockRestore();
    });

    [
      { value: null, description: 'null' },
      { value: undefined, description: 'undefined' },
      { value: '', description: 'empty string' },
    ].forEach(({ value, description }) => {
      it(`should not call setCompanyLogoPreview when fileContent is ${description}`, () => {
        const validMimeType = 'image/png';

        component.imageSource = 'existing-image';

        // Trigger the effect with falsy fileContent
        const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
        companyDetailsSignal.set({
          id: '1',
          tenant: 'test-tenant',
          companyName: 'Test Company',
          addressLine1: '123 Test St',
          addressLine2: '',
          city: 'Test City',
          stateProvince: 'Test State',
          postalCode: '12345',
          companyLogoDetails: {
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: value,
            fileName: 'test-logo.png',
            mimeType: validMimeType,
          },
        });

        fixture.detectChanges();

        // When fileContent is falsy, hasLogo() returns false, so setCompanyLogoPreview is not called
        // and imageSource remains unchanged
        expect(component.imageSource).toBe('existing-image');
      });
    });

    it('should not set imageSource when logo details are missing', () => {
      component.imageSource = 'existing-image';

      // Trigger the effect with no logo details
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        companyLogoDetails: null,
      });

      fixture.detectChanges();

      // hasLogo() returns false, so setCompanyLogoPreview is not called
      // imageSource should remain unchanged in this case
      expect(component.imageSource).toBe('existing-image');
    });
  });

  describe('uploadCompanyLogo ', () => {
    it('should mark form as dirty and update all logo fields with converted file data', async () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const expectedBase64 = 'dGVzdCBjb250ZW50'; // "test content" in base64 without prefix

      // Mock FileReader to simulate base64 conversion
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: `data:image/png;base64,${expectedBase64}`,
        onload: null,
      };
      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

      // Set up initial state with existing logo details
      component.companyDetailsForm.get('companyLogoDetails')?.patchValue({
        spaceId: 'existing-space-123',
        folderId: 'existing-folder-456',
        fileId: 'existing-file-789',
        fileContent: 'existing-file-content',
        fileName: 'existing-file-name.jpg',
        mimeType: 'image/jpeg',
      });
      component.companyDetailsForm.markAsPristine();

      // Verify initial state
      expect(component.companyDetailsForm.dirty).toBe(false);
      expect(component.companyDetailsForm.get('companyLogoDetails.fileId')?.value).toBe('existing-file-789');

      // Upload the file
      await component.uploadCompanyLogo(mockFile);

      // Trigger the FileReader onload callback
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // Verify form is marked as dirty
      expect(component.companyDetailsForm.dirty).toBe(true);
      expect(component.companyDetailsForm.get('companyLogoDetails')?.dirty).toBe(true);

      // Verify spaceId and folderId remain unchanged
      expect(component.companyDetailsForm.get('companyLogoDetails.fileId')?.value).toBe('existing-file-789');
      expect(component.companyDetailsForm.get('companyLogoDetails.spaceId')?.value).toBe('existing-space-123');
      expect(component.companyDetailsForm.get('companyLogoDetails.folderId')?.value).toBe('existing-folder-456');

      // Verify new file data is set in the form
      expect(component.companyDetailsForm.get('companyLogoDetails.fileContent')?.value).toBe(expectedBase64);
      expect(component.companyDetailsForm.get('companyLogoDetails.fileName')?.value).toBe('test-logo.png');
      expect(component.companyDetailsForm.get('companyLogoDetails.mimeType')?.value).toBe('image/png');
    });

    it('should save company details with uploaded file content and fileName when file is uploaded', async () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const expectedBase64 = 'dGVzdCBjb250ZW50'; // "test content" in base64 without prefix

      // Mock FileReader to simulate base64 conversion
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: `data:image/png;base64,${expectedBase64}`,
        onload: null,
      };
      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

      // Set initial form values with logo details
      component.companyDetailsForm.patchValue({
        companyName: 'Test Company with Logo',
        addressLine1: '456 Logo St',
        city: 'Logo City',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
        },
      });
      component.companyDetailsForm.markAsPristine();

      // Upload the file - this converts file immediately and updates form
      await component.uploadCompanyLogo(mockFile);

      // Trigger FileReader.onload to simulate file reading completion
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // Verify FileReader was called
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);

      // Verify form is now dirty and contains the converted file data
      expect(component.companyDetailsForm.dirty).toBe(true);
      expect(component.companyDetailsForm.get('companyLogoDetails.fileContent')?.value).toBe(expectedBase64);
      expect(component.companyDetailsForm.get('companyLogoDetails.fileName')?.value).toBe('test-logo.png');
      expect(component.companyDetailsForm.get('companyLogoDetails.mimeType')?.value).toBe('image/png');

      // Advance timers to trigger debounce on form valueChanges
      jest.runAllTimers();

      // Wait for async operations to complete
      await fixture.whenStable();

      // Verify save was called with the converted file data
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Test Company with Logo',
          addressLine1: '456 Logo St',
          city: 'Logo City',
          companyLogoDetails: expect.objectContaining({
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: 'file-789',
            fileContent: expectedBase64,
            fileName: 'test-logo.png',
            mimeType: 'image/png',
          }),
        })
      );
    });

    it('should handle FileReader error when converting file to base64', async () => {
      // Suppress console.error for this test since we're intentionally triggering an error
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');

      // Mock FileReader to simulate an error during file reading
      let capturedOnError: (() => void) | null = null;
      const mockFileReader: MockFileReader & { onerror: (() => void) | null } = {
        readAsDataURL: jest.fn(),
        result: null,
        onload: null,
        onerror: null,
      };

      globalThis.FileReader = jest.fn(() => {
        // Capture the onerror handler when it's set
        Object.defineProperty(mockFileReader, 'onerror', {
          set(handler) {
            capturedOnError = handler;
          },
          get() {
            return capturedOnError;
          },
        });
        return mockFileReader;
      }) as unknown as typeof FileReader;

      // Set initial form values with logo details
      component.companyDetailsForm.patchValue({
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        city: 'Test City',
        companyLogoDetails: {
          spaceId: 'space-123',
          folderId: 'folder-456',
          fileId: 'file-789',
        },
      });
      component.companyDetailsForm.markAsPristine();

      // Upload the file - this sets uploadedFile internally and marks form as dirty
      await component.uploadCompanyLogo(mockFile);

      // Advance timers to trigger debounce (this will trigger the valueChanges subscription)
      jest.runAllTimers();

      // Wait a bit for the async switchMap to start
      await Promise.resolve();

      // Verify the FileReader was created and readAsDataURL was called
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);

      // Simulate FileReader error by calling the captured onerror handler
      if (capturedOnError) {
        capturedOnError();
      }

      // Wait for async operations to complete
      await fixture.whenStable();

      // The save should not be called because the file conversion failed
      expect(saveSpy).not.toHaveBeenCalled();

      // Verify console.error was called with the error
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to convert file to base64:', expect.any(Error));

      // Restore console.error
      consoleErrorSpy.mockRestore();
    });

    it('should show spinner and disable button while file is being uploaded', async () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });

      // Upload a file - this sets uploadedFile and marks form dirty
      await component.uploadCompanyLogo(mockFile);
      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      const uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeTruthy();
      expect(uploadButton.disabled).toBe(true);
    });

    it('should hide spinner and enable button after successful file upload', async () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });

      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const companyDetailsErrorSignal = applicationSettingsApi.companyDetailsError as ReturnType<
        typeof signal<Error | null>
      >;

      await component.uploadCompanyLogo(mockFile);
      fixture.detectChanges();

      let spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      let uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeTruthy();
      expect(uploadButton.disabled).toBe(true);

      // Ensure no error is set (success case)
      companyDetailsErrorSignal.set(null);

      // Trigger the effect by updating company details (as it would after successful save)
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
      });

      fixture.detectChanges();

      // After successful processing, uploadedFile should be cleared (null)
      // So spinner should be hidden and button should be enabled again
      spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeFalsy();
      expect(uploadButton.disabled).toBe(false);
    });

    it('should hide spinner and enable button when save fails with error', async () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const mockError = new Error('Failed to save company details');

      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const companyDetailsErrorSignal = applicationSettingsApi.companyDetailsError as ReturnType<
        typeof signal<Error | null>
      >;

      await component.uploadCompanyLogo(mockFile);
      fixture.detectChanges();

      // Verify spinner is shown and button is disabled initially (uploadedFile !== null)
      let spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      let uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeTruthy();
      expect(uploadButton.disabled).toBe(true);

      // Simulate the save failing - set the error signal FIRST
      companyDetailsErrorSignal.set(mockError);

      // Then trigger the effect by updating company details (as it would after the save attempt fails)
      // This simulates the effect running when companyDetails is updated after a failed save
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
      });

      fixture.detectChanges();

      // After error handling, uploadedFile should be cleared (null)
      // So spinner should be hidden and button should be enabled again
      spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeFalsy();
      expect(uploadButton.disabled).toBe(false);
    });
  });

  describe('isLoadingCompanyDetails spinner', () => {
    it('should show spinner when company details are loading', () => {
      // Set up signals to indicate loading state
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      // No data yet and not loaded = loading state
      companyDetailsSignal.set(null);
      isLoadedSignal.set(false);

      fixture.detectChanges();

      const spinnerOverlay = fixture.nativeElement.querySelector('.spinner-overlay');
      const spinner = fixture.nativeElement.querySelector('.spinner-overlay modus-spinner');

      expect(spinnerOverlay).toBeTruthy();
      expect(spinner).toBeTruthy();
      expect(component.isLoadingCompanyDetails()).toBe(true);
    });

    it('should hide spinner when company details have loaded', () => {
      // Set up signals to indicate loaded state
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      // Data is present and loaded
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
      });
      isLoadedSignal.set(true);

      fixture.detectChanges();

      const spinnerOverlay = fixture.nativeElement.querySelector('.spinner-overlay');

      expect(spinnerOverlay).toBeFalsy();
      expect(component.isLoadingCompanyDetails()).toBe(false);
    });

    it('should hide spinner when loading fails (data loaded but no id)', () => {
      // Set up signals to indicate error/empty state
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      // No data but marked as loaded (error case)
      companyDetailsSignal.set(null);
      isLoadedSignal.set(true);

      fixture.detectChanges();

      const spinnerOverlay = fixture.nativeElement.querySelector('.spinner-overlay');

      expect(spinnerOverlay).toBeFalsy();
      expect(component.isLoadingCompanyDetails()).toBe(false);
    });

    it('should hide spinner when company details have data with id', () => {
      // Set up signals with data present
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      // Data with id present (even if not marked as loaded)
      companyDetailsSignal.set({
        id: '123',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
      });
      isLoadedSignal.set(false);

      fixture.detectChanges();

      const spinnerOverlay = fixture.nativeElement.querySelector('.spinner-overlay');

      expect(spinnerOverlay).toBeFalsy();
      expect(component.isLoadingCompanyDetails()).toBe(false);
    });

    it('should verify spinner size matches SPINNER_SIZE constant', () => {
      // Set up loading state
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      companyDetailsSignal.set(null);
      isLoadedSignal.set(false);

      fixture.detectChanges();

      const spinner = fixture.nativeElement.querySelector('.spinner-overlay modus-spinner');

      expect(spinner).toBeTruthy();
      expect(spinner.size).toBe(component.SPINNER_SIZE);
      expect(component.SPINNER_SIZE).toBe('96px');
    });

    it('should hide spinner when there is a companyDetailsError', () => {
      // Simulate error state
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const errorSignal = applicationSettingsApi.companyDetailsError as ReturnType<typeof signal<Error | null>>;
      const isLoadedSignal = applicationSettingsApi.isCompanyDetailsLoaded as ReturnType<typeof signal<boolean>>;

      companyDetailsSignal.set(null);
      isLoadedSignal.set(false);
      errorSignal.set(new Error('Failed to load company details'));

      fixture.detectChanges();

      // Verify spinner is hidden when there's an error
      expect(component.isLoadingCompanyDetails()).toBe(false);
    });
  });

  describe('companyDetailsError effect', () => {
    it('should call patchForm and mark form as pristine when companyDetailsError signal has an error', () => {
      applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const errorSignal = applicationSettingsApi.companyDetailsError as ReturnType<typeof signal<Error | null>>;
      const patchFormSpy = jest.spyOn(component, 'patchForm');
      const markAsPristineSpy = jest.spyOn(component.companyDetailsForm, 'markAsPristine');

      component.companyDetailsForm.markAsDirty();
      expect(component.companyDetailsForm.dirty).toBe(true);

      // Trigger the error signal
      errorSignal.set(new Error('Failed to load company details'));
      fixture.detectChanges();

      expect(patchFormSpy).toHaveBeenCalled();
      expect(markAsPristineSpy).toHaveBeenCalled();
      expect(component.companyDetailsForm.pristine).toBe(true);
    });

    it('should not call patchForm when companyDetailsError signal is null', () => {
      const errorSignal = applicationSettingsApi.companyDetailsError as ReturnType<typeof signal<Error | null>>;
      const patchFormSpy = jest.spyOn(component, 'patchForm');

      errorSignal.set(null);
      fixture.detectChanges();

      patchFormSpy.mockClear();

      // Trigger again with null
      errorSignal.set(null);
      fixture.detectChanges();

      expect(patchFormSpy).not.toHaveBeenCalled();
    });

    it('should restore form values from companyDetailsModel when error occurs', () => {
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;
      const errorSignal = applicationSettingsApi.companyDetailsError as ReturnType<typeof signal<Error | null>>;

      companyDetailsSignal.set({
        id: '999',
        tenant: 'test-tenant',
        companyName: 'Original Company',
        addressLine1: '999 Original St',
        addressLine2: 'Suite 999',
        city: 'Original City',
        stateProvince: 'Original State',
        postalCode: '99999',
        country: 'CA',
      });

      // User changes
      component.companyDetailsForm.patchValue({
        companyName: 'Modified Company',
        addressLine1: 'Modified Address',
      });
      component.companyDetailsForm.markAsDirty();

      // Trigger error
      errorSignal.set(new Error('Save failed'));
      fixture.detectChanges();

      // Verify form was restored to original values
      expect(component.companyDetailsForm.get('companyName')?.value).toBe('Original Company');
      expect(component.companyDetailsForm.get('addressLine1')?.value).toBe('999 Original St');
      expect(component.companyDetailsForm.get('addressLine2')?.value).toBe('Suite 999');
      expect(component.companyDetailsForm.pristine).toBe(true);
    });
  });
});
