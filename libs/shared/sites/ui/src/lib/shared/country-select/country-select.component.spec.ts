import { using } from 'jasmine-test-cases';
import { Country } from '@hcworkspace/shared/sites/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { NgSelectModule } from '@ng-select/ng-select';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CountrySelectComponent } from './country-select.component';
import { of } from 'rxjs';

describe('CountrySelectComponent', () => {
  let component: CountrySelectComponent;
  let fixture: ComponentFixture<CountrySelectComponent>;

  const mockedCountryCodes: {code:string}[] = [
    { code: "AF" },
    { code: "AX" },
    { code: "AL" },
  ];

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [NgSelectModule, NgOptionHighlightModule, FormsModule, ReactiveFormsModule, TranslocoTestingModule],
      declarations: [ CountrySelectComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CountrySelectComponent);
    component = fixture.componentInstance;
    component.countryCode = mockedCountryCodes;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should give translated countries from country codes', () => {
    const expectedCountries: Country[] =[
      { name: "British Indian Ocean Territory", code: "IO" },
    ]
    const countryCodes: {code:string}[] = [
      { code: "IO" },
    ]
    const resultCountries = "British Indian Ocean Territory";

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue(resultCountries);

    fixture = TestBed.createComponent(CountrySelectComponent);
    component = fixture.componentInstance;
    component.countryCode = countryCodes;
    fixture.detectChanges();

    expect(translationSpy).toHaveBeenCalled();
    expect(component.countries).toEqual(expectedCountries);
  })

  it('should emit selected country', () => {
    const country = { name: "Denmark", code: "DK" };
    const spyCountryChanged = spyOn(component.selectedCountryChange, 'emit');

    component.onSelectionChanged(country);
    expect(spyCountryChanged).toHaveBeenCalledWith(country);
  });

  using
    .cases(
      [
        'den',
        { name: "Denmark", code: "DK" },
        true
      ],
      [
        'yzx',
        { name: "Denmark", code: "DK" },
        false
      ]
    )
    .it('searchcountryFn should match searched name within country list', (searchTerm, country, isMatch) => {
      const result = component.searchCountryFn(searchTerm, country);
      expect(result).toEqual(isMatch);
    });

  using
    .cases(
      [
        { name: "British Indian Ocean Territory", code: "IO" },
        { name: "Denmark", code: "DK" },
        -1
      ],
      [
        { name: "Denmark", code: "DK" },
        { name: "British Indian Ocean Territory", code: "IO" },
        1
      ]
    )
    .it('compareCountry should compare two countries by their translated name', (first, second, expectedValue) => {
      const result = component.compareCountries(first, second);

      expect(result).toEqual(expectedValue);
    });

});
