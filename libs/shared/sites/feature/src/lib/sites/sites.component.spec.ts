import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SitesFacade } from '@hcworkspace/shared/sites/data-access';
import { Site } from '@hcworkspace/data-models/estimate-models';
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
      addressLine2: 'ad2',
    },
  ];

  sitesFacadeStub = <any>{
    openPanel() {},
    closePanel() {},
    saveSite(site) {},
    deleteSite(site) {},
    get sites$() {
      return of(sites);
    },
    get isPanelOpen$() {
      return of(false);
    },
    get isSpinnerVisible$() {
      return of(false);
    },
  };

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

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, UiCommonTestDoublesModule, TranslocoTestingModule, RouterTestingModule],
      declarations: [SitesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: SitesFacade, useValue: sitesFacadeStub },
      ],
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
      component.sites$.subscribe((data) => {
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
          country: country,
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, country]
          .filter(Boolean)
          .join(', ');

        const address = component.composeSiteAddress(site as any);

        expect(address).toEqual(expectedAddress);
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
          country: country,
        };

        const address = component.composeSiteAddress(site as any);

        expect(/([,])\1{1,}/.test(address)).toEqual(false);
      }
    );

  it('should navigate to site details page when the create new button is pressed', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.createNewSite();

    expect(router.navigate).toHaveBeenCalledWith(['sites/details']);
  });

  it('should compose site address from all address details and translate country code', () => {
    const translatedCountry = 'Germany';
    const site = {
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'DE',
    };
    const expectedAddress = ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', translatedCountry]
      .filter(Boolean)
      .join(', ');

    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate').and.returnValue('Germany');

    const address = component.composeSiteAddress(site as any);

    expect(address).toEqual(expectedAddress);
    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', 'France', ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', '', ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', undefined, ''],
      ['AddLine1', 'AddLine2', 'City', 'Region', 'Zip', null, '']
    )
    .it(
      'should not translate country value if it is not a country code and should return an empty string',
      (addressLine1, addressLine2, city, stateProvince, postalCode, country, translatedCountry) => {
        const site = {
          addressLine1: addressLine1,
          addressLine2: addressLine2,
          city: city,
          stateProvince: stateProvince,
          postalCode: postalCode,
          country: country,
        };
        const expectedAddress = [addressLine1, addressLine2, city, stateProvince, postalCode, translatedCountry]
          .filter(Boolean)
          .join(', ');

        const translocoService = TestBed.inject(TranslocoService);
        const translationSpy = spyOn(translocoService, 'translate');

        const address = component.composeSiteAddress(site as any);

        expect(address).toEqual(expectedAddress);
        expect(translationSpy).toHaveBeenCalledTimes(0);
      }
    );

  it('should navigate to details page for selected site', () => {
    const selectedId = '__test__';
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    const event = {
      data: { id: selectedId },
    };
    component.editSelectedSite(event);
    expect(router.navigate).toHaveBeenCalledWith(['sites/details'], { queryParams: { id: selectedId } });
  });

  it('onOpenSitesPanel should open the sites panel', () => {
    spyOn(sitesFacadeStub, 'openPanel');

    component.onOpenSitesPanel();

    expect(sitesFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('onOpenSitesPanel should reset the selected site', () => {
    const expectedSite: Site = {
      id: '',
      name: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };

    component.onOpenSitesPanel();

    expect(component.selectedSite).toEqual(expectedSite);
  });

  it('onCloseSitesPanel should close the sites panel', () => {
    spyOn(sitesFacadeStub, 'closePanel');

    component.onCloseSitesPanel();

    expect(sitesFacadeStub.closePanel).toHaveBeenCalledTimes(1);
  });

  it('onSaveSite should save the site', () => {
    const site: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    spyOn(sitesFacadeStub, 'saveSite');

    component.onSaveSite(site);

    expect(sitesFacadeStub.saveSite).toHaveBeenCalledTimes(1);
    expect(sitesFacadeStub.saveSite).toHaveBeenCalledWith(site);
  });

  it('openSitePanelForEdit should call the site fixture for openPanel', () => {
    spyOn(sitesFacadeStub, 'openPanel');
    const receivedData = {
      data: null,
    };

    component.openSitePanelForEdit(receivedData);
    fixture.detectChanges();

    expect(sitesFacadeStub.openPanel).toHaveBeenCalledTimes(1);
  });

  it('openSitePanelForEdit should set the selectedSite to the given value', () => {
    const expectedSite: Site = {
      id: '123',
      name: 'test',
      addressLine1: 'testAddress1',
      addressLine2: 'testAddress2',
      city: 'testCity',
      stateProvince: 'testStateprovince',
      postalCode: 'testPostalCode',
      country: 'testCountry',
    };
    const receivedData = {
      data: expectedSite,
    };

    component.openSitePanelForEdit(receivedData);
    fixture.detectChanges();

    expect(component.selectedSite).toEqual(expectedSite);
  });

  it('onDeleteSite should call the site facade with delete action', () => {
    const expectedSiteId = 'deleteId';
    spyOn(sitesFacadeStub, 'deleteSite');

    component.onDeleteSite(expectedSiteId);

    expect(sitesFacadeStub.deleteSite).toHaveBeenCalledTimes(1);
    expect(sitesFacadeStub.deleteSite).toHaveBeenCalledWith(expectedSiteId);
  });
});
