import { using } from 'jasmine-test-cases';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedUserInterfaceDirectivesModule } from '@hcworkspace/shared/user-interface/directives';
import { NgSelectModule } from '@ng-select/ng-select';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { CountrySelectComponent } from './country-select.component';
import { of } from 'rxjs';

describe('CountrySelectComponent', () => {
  let component: CountrySelectComponent;
  let fixture: ComponentFixture<CountrySelectComponent>;

  const mockedCountries = { AF: 'test', AX: 'test', AL: 'test', RO: 'Romania' };

  const translocoServiceStub: TranslocoService = <any>{
    translate() { },
    translateObject() {
      return mockedCountries;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [NgSelectModule, SharedUserInterfaceDirectivesModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
        declarations: [CountrySelectComponent],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(CountrySelectComponent);
    component = fixture.componentInstance;
    component.countries = <any>mockedCountries;
    component.currentCountry = { code: '', name: '' };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onSelectionChanged should emit selected country when a country is selected', () => {
    const country = { code: 'DK', name: 'Denmark' };
    const expectedValue = 'DK';
    const spyCountryChanged = spyOn(component.selectedCountryChange, 'emit');

    component.onSelectionChanged(country);

    expect(spyCountryChanged).toHaveBeenCalledWith(expectedValue);
    expect(component.currentCountry).toEqual(country);
  });

  it('onSelectionChanged should emit null when the selection is cleared', () => {
    const country = null;
    const expectedValue = '';
    const spyCountryChanged = spyOn(component.selectedCountryChange, 'emit');

    component.onSelectionChanged(country);

    expect(spyCountryChanged).toHaveBeenCalledWith(expectedValue);
    expect(component.currentCountry).toEqual(country);
  });

  it('onSearch should reset selected country when search term is empty', () => {
    const expectedCountryCode = '';
    const searchTerm = { term: '' };
    const spyCountryChanged = spyOn(component.selectedCountryChange, 'emit');

    component.onSearch(searchTerm);

    expect(component.currentCountry).toEqual(null);
    expect(spyCountryChanged).toHaveBeenCalledWith(expectedCountryCode);
  });

  it('onSearch should not reset selected country when search term is not empty', () => {
    const selectedCountry = { code: 'RO', name: 'Romania' };
    const searchTerm = { term: 'Rom' };
    component.currentCountry = selectedCountry;

    component.onSearch(searchTerm);

    expect(component.currentCountry).toEqual(selectedCountry);
  });

  using
    .cases(['den', { name: 'Denmark', code: 'DK' }, true], ['yzx', { name: 'Denmark', code: 'DK' }, false])
    .it('searchcountryFn should match searched name within country list', (searchTerm, country, isMatch) => {
      const result = component.searchCountryFn(searchTerm, country);
      expect(result).toEqual(isMatch);
    });

  it('should show full selection of countries when no restricted codes are specified', () => {
    expect(component.countries.length).toEqual(4);
  });

  it('should show restricted selection of countries when restricted codes are specified', () => {
    const fixture = TestBed.createComponent(CountrySelectComponent);
    const component = fixture.componentInstance;
    component.countries = <any>mockedCountries;
    component.restrictedCodes = 'AX,AL';
    fixture.detectChanges();

    expect(component.countries.length).toEqual(2);
    expect(component.countries[0].code).toEqual('AX');
    expect(component.countries[1].code).toEqual('AL');
  });
});
