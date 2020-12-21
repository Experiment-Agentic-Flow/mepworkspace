import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Site, SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxDataGridModule } from 'devextreme-angular';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import { SitesComponent } from './sites.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('SitesComponent', () => {
  let component: SitesComponent;
  let fixture: ComponentFixture<SitesComponent>;
  let sitesFacadeStub: SitesFacade;

  const sites: Site[] = [
    {
      id: '3121',
      name: 'name example',
      stateProvince: 'state example',
      postalCode: 'postal example',
      country: 'country example',
      city: 'city example',
      addressLine1: 'ad1',
      addressLine2: 'ad2'
    }
  ];

  sitesFacadeStub = <any>{
    get sites$() {
      return of(sites);
    }
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return 'Countryity';
    },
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
      imports: [DxDataGridModule, UiCommonTestDoublesModule, TranslocoTestingModule, RouterTestingModule],
      declarations: [SitesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SitesFacade, useValue: sitesFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load all sites', async(() => {
    fixture.whenStable().then(() => {
      let emits: Site[];
      component.sites$.subscribe(data => {
        emits = data;
      });
      expect(emits).toEqual(sites);
    });
  }));

  using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'Countryity'],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity']
    )
    .it(
      'should compose site address from all address details',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, country]
          .filter(Boolean)
          .join(', ');

        const name = component.composeSiteAddress(site as any);

        expect(name).toEqual(expectedAddress);
      }
    );

  using
    .cases(
      [NaN, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'Countryity'],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      [undefined, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity'],
      [455, 'AddLine2', 'City', 'Region', 'Zip', 'Countryity']
    )
    .it(
      'should correctly compose site address skipping the undefined address details without adding consecutive commas',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country
        };

        const name = component.composeSiteAddress(site as any);

        expect(/([,])\1{1,}/.test(name)).toEqual(false);
      }
    );

  it('should navigate to site details page when the create new button is pressed', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.createNewSite();

    expect(router.navigate).toHaveBeenCalledWith(['sites/details']);
  });

  using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'DE', 'Germany'],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'DE', 'Germany'],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'DE', 'Germany']
    )
    .it(
      'should compose site address from all address details and translate country code',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country, translatedCountry) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, translatedCountry]
          .filter(Boolean)
          .join(', ');

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate').and.returnValue("Germany");

        const name = component.composeSiteAddress(site as any);

        expect(name).toEqual(expectedAddress);
        expect(translationSpy).toHaveBeenCalledTimes(1);
      }
    );

    using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', '', ''],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', '', ''],
      [null, 'AddLine2', 'City', 'Region', 'Zip', '', '']
    )
    .it(
      'should not translate country value if it is an empty string',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country, translatedCountry) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, translatedCountry]
          .filter(Boolean)
          .join(', ');

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        const name = component.composeSiteAddress(site as any);

        expect(name).toEqual(expectedAddress);
        expect(translationSpy).toHaveBeenCalledTimes(0);
      }
    );

    using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'France', ''],
      ['AddLine1', 'AddLine2', '', 'Region', 'Zip', 'France', ''],
      [null, 'AddLine2', 'City', 'Region', 'Zip', 'France', '']
    )
    .it(
      'should not translate country value if it is not a country code and should return empty string',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country, translatedCountry) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, translatedCountry]
          .filter(Boolean)
          .join(', ');

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        const name = component.composeSiteAddress(site as any);

        expect(name).toEqual(expectedAddress);
        expect(translationSpy).toHaveBeenCalledTimes(1);
      }
    );

});
