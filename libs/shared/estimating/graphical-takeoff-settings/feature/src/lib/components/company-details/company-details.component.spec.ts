import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyDetailsComponent } from './company-details.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MockService } from 'ng-mocks';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { Signal, signal } from '@angular/core';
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
  describe('patchForm', () => {
    it('should not patch form when companyDetailsModel is null or undefined', () => {
      const patchValueSpy = jest.spyOn(component.companyDetailsForm, 'patchValue');
      component.companyDetailsModel = null;

      component.patchForm();

      expect(patchValueSpy).not.toHaveBeenCalled();

      component.companyDetailsModel = undefined;
      component.patchForm();

      expect(patchValueSpy).not.toHaveBeenCalled();
    });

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

      expect(resetSpy).toHaveBeenCalledWith({ spaceId: '', folderId: '', fileId: '' });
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

  describe('uploadCompanyLogo ', () => {
    it('should display uploaded logo preview after file upload completes', () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const mockBase64 = 'data:image/png;base64,mockBase64String';

      // Mock FileReader to simulate browser behavior
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: mockBase64,
        onload: null,
      };

      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

      component.textVisible = true;
      component.isCompanyDropActive = true;
      component.imageSource = '';

      // Trigger the public API - upload a file
      component.uploadCompanyLogo(mockFile);

      // Trigger the effect by updating companyDetails to simulate the save completing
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
      });

      fixture.detectChanges();

      // Simulate FileReader completing
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      expect(component.imageSource).toBe(mockBase64);
      expect(component.isCompanyDropActive).toBe(false);
      expect(component.textVisible).toBe(false);
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
    });

    it('should mark form as dirty and set companyLogoDetails.fileId to empty when uploading a file', async () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });

      // Set up initial state with existing logo details
      component.companyDetailsForm.get('companyLogoDetails')?.patchValue({
        spaceId: 'existing-space-123',
        folderId: 'existing-folder-456',
        fileId: 'existing-file-789',
      });
      component.companyDetailsForm.markAsPristine();

      // Verify initial state
      expect(component.companyDetailsForm.dirty).toBe(false);
      expect(component.companyDetailsForm.get('companyLogoDetails.fileId')?.value).toBe('existing-file-789');

      // Upload the file
      await component.uploadCompanyLogo(mockFile);

      // Verify form is marked as dirty
      expect(component.companyDetailsForm.dirty).toBe(true);
      expect(component.companyDetailsForm.get('companyLogoDetails')?.dirty).toBe(true);

      // Verify fileId is set to empty string
      expect(component.companyDetailsForm.get('companyLogoDetails.fileId')?.value).toBe('');

      // Verify spaceId and folderId remain unchanged
      expect(component.companyDetailsForm.get('companyLogoDetails.spaceId')?.value).toBe('existing-space-123');
      expect(component.companyDetailsForm.get('companyLogoDetails.folderId')?.value).toBe('existing-folder-456');
    });

    it('should save company details with uploaded file content and fileName when uploadedFile is present', async () => {
      const saveSpy = jest.spyOn(applicationSettingsApi, 'saveCompanyDetails');
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });

      // Mock FileReader to simulate base64 conversion
      const mockBase64 = 'data:image/png;base64,dGVzdCBjb250ZW50'; // "test content" in base64
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: mockBase64,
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

      // Upload the file - this sets uploadedFile internally and marks form as dirty
      await component.uploadCompanyLogo(mockFile);

      // Advance timers to trigger debounce
      jest.runAllTimers();

      // Trigger FileReader.onload to simulate file reading completion
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // Wait for all promises to resolve
      await Promise.resolve();
      await fixture.whenStable();

      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: 'Test Company with Logo',
          addressLine1: '456 Logo St',
          city: 'Logo City',
          companyLogoDetails: expect.objectContaining({
            spaceId: 'space-123',
            folderId: 'folder-456',
            fileId: '', // fileId is reset to empty when uploading new file
            fileContent: 'dGVzdCBjb250ZW50', // Base64 without the prefix
            fileName: 'test-logo.png',
          }),
        })
      );
    });

    it('should handle FileReader error when converting file to base64', async () => {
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
    });

    it('should sanitize the image URL when setting logo preview', () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const mockBase64 = 'data:image/png;base64,mockBase64String';
      const sanitizedUrl = 'sanitized-url';

      // Get the DomSanitizer instance from the component's injector
      const sanitizer = TestBed.inject(DomSanitizer);
      const sanitizeSpy = jest.spyOn(sanitizer, 'sanitize').mockReturnValue(sanitizedUrl);

      // Mock FileReader to simulate browser behavior
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: mockBase64,
        onload: null,
      };

      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

      component.imageSource = '';

      // Trigger the public API - upload a file
      component.uploadCompanyLogo(mockFile);

      // Trigger the effect by updating companyDetails to simulate the save completing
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
      });

      fixture.detectChanges();

      // Simulate FileReader completing
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // Verify sanitizer was called with correct context and URL
      expect(sanitizeSpy).toHaveBeenCalledWith(4, mockBase64); // SecurityContext.URL = 4
      expect(component.imageSource).toBe(sanitizedUrl);
    });

    it('should prevent race condition by processing uploaded file only once', () => {
      const mockFile = new File(['test content'], 'test-logo.png', { type: 'image/png' });
      const mockBase64 = 'data:image/png;base64,mockBase64String';

      // Mock FileReader to simulate browser behavior
      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: mockBase64,
        onload: null,
      };

      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

      // Set initial state
      component.imageSource = '';
      component.textVisible = true;

      // Upload a file
      component.uploadCompanyLogo(mockFile);

      // Get the company details signal
      const companyDetailsSignal = applicationSettingsApi.companyDetails as ReturnType<typeof signal<CompanyDetails>>;

      // Trigger the effect multiple times by updating the signal repeatedly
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

      // Simulate FileReader completing
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // Capture the state after first update
      const imageSourceAfterFirstUpdate = component.imageSource;
      const textVisibleAfterFirstUpdate = component.textVisible;

      // Trigger the effect AGAIN with a different update
      companyDetailsSignal.set({
        id: '1',
        tenant: 'test-tenant',
        companyName: 'Test Company Updated',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
      });

      fixture.detectChanges();

      // Verify the public state: image preview was set correctly and remains stable
      expect(component.imageSource).toBe(mockBase64);
      expect(component.textVisible).toBe(false);

      // Verify FileReader was only called once despite multiple signal updates
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledTimes(1);
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);

      // Verify state didn't change after the second signal update (no reprocessing)
      expect(component.imageSource).toBe(imageSourceAfterFirstUpdate);
      expect(component.textVisible).toBe(textVisibleAfterFirstUpdate);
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
      const mockBase64 = 'data:image/png;base64,mockBase64String';

      const mockFileReader: MockFileReader = {
        readAsDataURL: jest.fn(),
        result: mockBase64,
        onload: null,
      };

      globalThis.FileReader = jest.fn(() => mockFileReader) as unknown as typeof FileReader;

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

      // Simulate FileReader completing
      if (mockFileReader.onload) {
        mockFileReader.onload();
      }

      // After successful processing, uploadedFile should be cleared (null)
      // So spinner should be hidden and button should be enabled again
      spinner = fixture.nativeElement.querySelector('#companyLogoUploadStatus');
      uploadButton = fixture.nativeElement.querySelector('#btnUploadNewLogo') as HTMLButtonElement;

      expect(spinner).toBeFalsy();
      expect(uploadButton.disabled).toBe(false);
      expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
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
});
