jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component } = jest.requireActual<typeof import('@angular/core')>('@angular/core');
  function makeStub(sel: string) {
    @Component({ selector: sel, standalone: true, template: '' })
    class Stub {}
    return Stub;
  }
  return {
    ModusWcButton: makeStub('modus-wc-button'),
    ModusWcAlert: makeStub('modus-wc-alert'),
    ModusWcCheckbox: makeStub('modus-wc-checkbox'),
    ModusWcDate: makeStub('modus-wc-date'),
    ModusWcFileDropzone: makeStub('modus-wc-file-dropzone'),
    ModusWcIcon: makeStub('modus-wc-icon'),
    ModusWcInputFeedback: makeStub('modus-wc-input-feedback'),
    ModusWcInputLabel: makeStub('modus-wc-input-label'),
    ModusWcModal: makeStub('modus-wc-modal'),
    ModusWcRadio: makeStub('modus-wc-radio'),
    ModusWcSelect: makeStub('modus-wc-select'),
    ModusWcTextInput: makeStub('modus-wc-text-input'),
    ModusWcTextarea: makeStub('modus-wc-textarea'),
  };
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { ProjectWizardLocationComponent } from './project-wizard-location.component';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';

describe('ProjectWizardLocationComponent', () => {
  let component: ProjectWizardLocationComponent;
  let fixture: ComponentFixture<ProjectWizardLocationComponent>;
  let picklist$: BehaviorSubject<{ name?: string; items?: unknown[] }[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    picklist$ = new BehaviorSubject([]);

    await TestBed.configureTestingModule({
      imports: [
        ProjectWizardLocationComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: PickListFacade,
          useValue: {
            getPickList: jest.fn(),
            picklist$: picklist$.asObservable(),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectWizardLocationComponent);
    fixture.componentRef.setInput('project', {
      jobsiteAddress: {
        city: 'Nashville',
        stateProvince: 'TN',
        country: 'US',
      },
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should patch form values from jobsiteAddress', () => {
    expect(component.form.controls.city.value).toBe('Nashville');
    expect(component.form.controls.stateProvince.value).toBe('TN');
    expect(component.form.controls.country.value).toBe('US');
  });

  it('should map picklists to country and region options', () => {
    picklist$.next([
      { name: 'Country', items: [{ value: 'US' }] },
      { name: 'LocationRegion', items: [{ value: 'South' }] },
    ]);

    expect(component.countryOptions()).toEqual([{ value: 'US' }]);
    expect(component.regionOptions()).toEqual([{ value: 'South' }]);
  });

  it('should ignore picklists without names and default missing items', () => {
    picklist$.next([{ items: [{ value: 'US' }] }, { name: 'Country' }, { name: 'LocationRegion', items: undefined }]);

    expect(component.countryOptions()).toEqual([]);
    expect(component.regionOptions()).toEqual([]);
  });

  it('should build country select options with labels and filtered empty values', () => {
    component.countryOptions.set([{ value: 'us', label: 'United States' }, { value: 'ca' }, { value: '' }] as never[]);

    const options = component.countrySelectOptions();

    expect(options).toEqual([
      { label: '', value: '' },
      { label: 'United States', value: 'US' },
      { label: 'CA', value: 'CA' },
    ]);
  });

  it('should drop country options with missing values', () => {
    component.countryOptions.set([{ label: 'Unknown' }] as never[]);

    const options = component.countrySelectOptions();

    expect(options).toEqual([{ label: '', value: '' }]);
  });

  it('should not require any fields when they are empty', () => {
    component.form.controls.country.setValue(null);
    component.form.controls.country.updateValueAndValidity();
    component.form.controls.city.setValue(null);
    component.form.controls.city.updateValueAndValidity();
    component.form.controls.addressLine1.setValue(null);
    component.form.controls.addressLine1.updateValueAndValidity();
    component.form.controls.stateProvince.setValue(null);
    component.form.controls.stateProvince.updateValueAndValidity();

    expect(component.form.controls.country.hasError('required')).toBe(false);
    expect(component.form.controls.city.hasError('required')).toBe(false);
    expect(component.form.controls.addressLine1.hasError('required')).toBe(false);
    expect(component.form.controls.stateProvince.hasError('required')).toBe(false);
  });

  it('should emit jobsite address updates on form changes', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.patchValue({
      region: 'NE',
      city: 'Boston',
      postalCode: '02110',
    });

    const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
    expect(lastCall?.jobsiteAddress?.region).toBe('NE');
    expect(lastCall?.jobsiteAddress?.city).toBe('Boston');
    expect(lastCall?.jobsiteAddress?.postalCode).toBe('02110');
  });

  it('should emit non-null address fields when provided', () => {
    const emitSpy = jest.spyOn(component.valueChange, 'emit');

    component.form.patchValue({
      addressLine1: '123 Main St',
      stateProvince: 'CA',
      country: 'US',
    });

    const lastCall = emitSpy.mock.calls[emitSpy.mock.calls.length - 1]?.[0];
    expect(lastCall?.jobsiteAddress?.addressLine1).toBe('123 Main St');
    expect(lastCall?.jobsiteAddress?.stateProvince).toBe('CA');
    expect(lastCall?.jobsiteAddress?.country).toBe('US');
  });
});
