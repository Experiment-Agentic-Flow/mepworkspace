import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';

import { SiteSelectComponent } from './site-select.component';

describe('SiteSelectComponent', () => {
  let component: SiteSelectComponent;
  let fixture: ComponentFixture<SiteSelectComponent>;

  const sites: Site[] = [
    {
      id: '2',
      name: 'A',
      stateProvince: 'state example',
      postalCode: 'postal example',
      country: 'country example',
      city: 'city example',
      addressLine1: 'ad1',
      addressLine2: 'ad2',
    },
    {
      id: '1',
      name: 'C',
      stateProvince: 'state example',
      postalCode: 'postal example',
      country: 'country example',
      city: 'city example',
      addressLine1: 'ad1',
      addressLine2: 'ad2',
    },
    {
      id: '3',
      name: 'B',
      stateProvince: 'state example',
      postalCode: 'postal example',
      country: 'country example',
      city: 'city example',
      addressLine1: 'ad1',
      addressLine2: 'ad2',
    },
  ];

  const mockedTranslationMap = {
    Countryity: 'Test',
    DE: 'Test',
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return 'Countryity';
    },
    translateObject() {
      return mockedTranslationMap;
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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule],
      declarations: [SiteSelectComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SiteSelectComponent);
    component = fixture.componentInstance;
    component.sites$ = of(sites);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'France',
        },
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: '',
        },
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: undefined,
        },
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: null,
        },
      ]
    )
    .it(
      'should not translate country value if it is not a country code and should return an empty string',
      (site: Site) => {
        const expectedTranslation = '';

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        const result = component.getCountryTranslation(site);

        expect(result).toEqual(expectedTranslation);
        expect(translationSpy).toHaveBeenCalledTimes(0);
      }
    );

  it('should translate country value if it is a country code and return correct value', () => {
    const translatedCountry = 'Germany';
    const site: Site = {
      id: 'Id',
      name: 'Name',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'DE',
    };

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    const address = component.getCountryTranslation(site);

    expect(address).toEqual(translatedCountry);
    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('onSelectionChanged should emit selected sites', () => {
    const sites = [
      {
        id: 'Id',
        name: 'Name',
        addressLine1: 'AddLine1',
        addressLine2: 'AddLine2',
        city: 'City',
        stateProvince: 'Region',
        postalCode: 'Zip',
        country: 'FR',
      },
      {
        id: 'Id',
        name: 'Name',
        addressLine1: 'AddLine1',
        addressLine2: 'AddLine2',
        city: 'City',
        stateProvince: 'Region',
        postalCode: 'Zip',
        country: 'DE',
      },
    ];
    const spyContactsChanged = spyOn(component.selectedSitesChange, 'emit');

    component.onSelectionChanged(sites);

    expect(spyContactsChanged).toHaveBeenCalledWith(sites);
  });

  using
    .cases(
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        'City Region Zip',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: '',
          country: 'FR',
        },
        'City Region',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: '',
          postalCode: 'Zip',
          country: 'FR',
        },
        'City Zip',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: '',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        'Region Zip',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: '',
          postalCode: '',
          country: 'FR',
        },
        'City',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: '',
          stateProvince: 'Region',
          postalCode: '',
          country: 'FR',
        },
        'Region',
      ],
      [
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: '',
          stateProvince: '',
          postalCode: 'Zip',
          country: 'FR',
        },
        'Zip',
      ]
    )
    .it('should format city details without adding trailing white spaces', (site: Site, expectedString) => {
      const result = component.getCityDetails(site);

      expect(result).toEqual(expectedString);
    });

  it('should emit an event which indicates on the fly creation of new site', () => {
    spyOn(component.createNewSite, 'emit');

    component.onCreateNewSite();

    expect(component.createNewSite.emit).toHaveBeenCalled();
  });

  using
    .cases(
      [
        'tes',
        {
          id: 'Id',
          name: 'TestName',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        true,
      ],
      [
        'ras',
        {
          id: 'Id',
          name: 'Name',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        false,
      ]
    )
    .it('searchSiteFn should match searched name within the existing sites', (searchTerm, site: Site, isMatched) => {
      const result = component.searchSiteFn(searchTerm, site);

      expect(result).toEqual(isMatched);
    });

  using
    .cases(
      [
        {
          id: 'Id',
          name: 'Brasov',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        {
          id: 'Id',
          name: 'Ploiesti',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        -1,
      ],
      [
        {
          id: 'Id',
          name: 'Ploiesti',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        {
          id: 'Id',
          name: 'Brasov',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        1,
      ],
      [
        {
          id: 'Id',
          name: 'Brasov',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        {
          id: 'Id',
          name: 'Brasov',
          addressLine1: 'AddLine1',
          addressLine2: 'AddLine2',
          city: 'City',
          stateProvince: 'Region',
          postalCode: 'Zip',
          country: 'FR',
        },
        0,
      ]
    )
    .it('compareSites should compare two sites by name', (one: Site, two: Site, expectedValue) => {
      const result = component.compareSites(one, two);

      expect(result).toEqual(expectedValue);
    });

  it('should clear selected sites', () => {
    const selectedSite: Site = {
      id: '1',
      name: 'ABC',
      addressLine1: 'Addr1',
      addressLine2: 'Addr2',
      city: 'Buzau',
      country: 'Romania',
      postalCode: '123',
      stateProvince: 'RO',
    };
    component.siteSelectForm.patchValue(selectedSite);
    fixture.detectChanges();
    const resetSpy = spyOn(component.siteSelectForm.get('selectedSitesFormControl'), 'reset');

    component.clearSelectedSites();

    expect(component.showRequiredValidatorError).toEqual(false);
    expect(resetSpy).toHaveBeenCalled();
    expect(component.siteSelectForm.value).toEqual({ selectedSitesFormControl: null });
  });

  it('should sort the input sites', fakeAsync(() => {
    let sites: Site[] = [];

    component.sortedSites$.subscribe((data) => (sites = data));
    tick();

    expect([sites[0].id, sites[1].id, sites[2].id]).toEqual(['2', '3', '1']);
  }));
});
