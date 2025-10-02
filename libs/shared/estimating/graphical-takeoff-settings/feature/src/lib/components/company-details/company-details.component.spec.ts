import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyDetailsComponent } from './company-details.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('CompanyDetailsComponent', () => {
  let component: CompanyDetailsComponent;
  let fixture: ComponentFixture<CompanyDetailsComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  beforeEach(async () => {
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
      providers: [{ provide: FormBuilder, useFactory: () => formBuilder }, { provide: TranslocoService }],
    }).compileComponents();

    fixture = TestBed.createComponent(CompanyDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have the companyNameInput defined after component initialization', () => {
    expect(component.companyNameInput).toBeDefined();
  });

  it('should focus companyNameInput after component initialization', (done) => {
    const focusSpy = jest.spyOn(component.companyNameInput.nativeElement, 'focus');
    (component as any).focusCompanyInput();
    
    setTimeout(() => {
      expect(focusSpy).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should initialize the form with correct controls', () => {
    expect(component.companyDetailsForm.contains('id')).toBeTruthy();
    expect(component.companyDetailsForm.contains('company')).toBeTruthy();
    expect(component.companyDetailsForm.contains('addressLine1')).toBeTruthy();
    expect(component.companyDetailsForm.contains('addressLine2')).toBeTruthy();
    expect(component.companyDetailsForm.contains('city')).toBeTruthy();
    expect(component.companyDetailsForm.contains('stateProvince')).toBeTruthy();
    expect(component.companyDetailsForm.contains('postalCode')).toBeTruthy();
    expect(component.companyDetailsForm.contains('country')).toBeTruthy();
  });

  it('should set selectedCountry when onCountryChange is called with valid country code', () => {
    const mockTranslateService = TestBed.inject(TranslocoService);
    jest.spyOn(mockTranslateService, 'translateObject').mockReturnValue({ US: 'United States' });
    jest.spyOn(mockTranslateService, 'translate').mockReturnValue('United States');

    component.onCountryChange('US');

    expect(component.selectedCountry).toEqual({ code: 'US', name: 'United States' });
  });

  it('should set selectedCountry to null when onCountryChange is called with invalid country code', () => {
    const mockTranslateService = TestBed.inject(TranslocoService);
    jest.spyOn(mockTranslateService, 'translateObject').mockReturnValue({ US: 'United States' });

    component.onCountryChange('INVALID_CODE');

    expect(component.selectedCountry).toBeNull();
  });
});
