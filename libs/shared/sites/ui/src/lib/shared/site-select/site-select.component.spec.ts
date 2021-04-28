import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';

import { SiteSelectComponent } from './site-select.component';

describe('SiteSelectComponent', () => {
  let component: SiteSelectComponent;
  let fixture: ComponentFixture<SiteSelectComponent>;

  const site: Site = {
    id: '111',
    name: 'Site Test',
    stateProvince: 'state example',
    postalCode: 'postal example',
    country: 'country example',
    city: 'city example',
    addressLine1: 'ad1',
    addressLine2: 'ad2',
  };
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
      imports: [NgSelectModule, NgOptionHighlightModule, TranslocoTestingModule, ReactiveFormsModule, FormsModule],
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
    component.sites = sites;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases([{ country: 'France' }], [{ country: '' }], [{ country: undefined }], [{ country: null }])
    .it(
      'should not translate country value if it is not a country code but should return an empty string',
      (site) => {
        const expectedTranslation = '';

      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'translate');

      const result = component.getCountryTranslation(site);

      expect(result).toEqual(expectedTranslation);
      expect(translationSpy).toHaveBeenCalledTimes(0);
    });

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

  using
    .cases(
      [{ city: 'City', stateProvince: 'Region', postalCode: 'Zip' }, 'City Region Zip'],
      [{ city: 'City', stateProvince: 'Region', postalCode: '' }, 'City Region'],
      [{ city: 'City', stateProvince: '', postalCode: 'Zip' }, 'City Zip'],
      [{ city: '', stateProvince: 'Region', postalCode: 'Zip' }, 'Region Zip'],
      [{ city: 'City', stateProvince: '', postalCode: '' }, 'City'],
      [{ city: '', stateProvince: 'Region', postalCode: '' }, 'Region'],
      [{ city: '', stateProvince: '', postalCode: 'Zip' }, 'Zip']
    )
    .it('getCityDetails should retrieve the formatted city details of a site', (site, expectedString) => {
      const result = component.getCityDetails(site);

      expect(result).toEqual(expectedString);
    });

  it('onCreateNewSite should emit an event which indicates on the fly creation of a new site', () => {
    spyOn(component.createNewSite, 'emit');

    component.onCreateNewSite();

    expect(component.createNewSite.emit).toHaveBeenCalled();
  });

  using
    .cases(['tes', { name: 'TestName' }, true], ['ras', { name: 'Name' }, false])
    .it('searchSiteFn should match searched name within the existing sites', (searchTerm, site, isMatched) => {
      const result = component.searchSiteFn(searchTerm, site);

      expect(result).toEqual(isMatched);
    });

  using
    .cases(
      [{ name: 'Brasov' }, { name: 'Ploiesti' }, -1],
      [{ name: 'Ploiesti' }, { name: 'Brasov' }, 1],
      [{ name: 'Brasov' }, { name: 'Brasov' }, 0]
    )
    .it('compareSites should compare two sites by name', (one, two, expectedValue) => {
      const result = component.compareSites(one, two);

      expect(result).toEqual(expectedValue);
    });

  it('clearSelectedSites should clear the selected site', () => {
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
    const resetSelectedSitesFormControlSpy = spyOn(component.siteSelectForm.get('selectedSitesFormControl'), 'reset');

    component.clearSelectedSites();

    expect(resetSelectedSitesFormControlSpy).toHaveBeenCalled();
    expect(component.siteSelectForm.value).toEqual({ selectedSitesFormControl: null });
  });

  it('sortedSites should be sorted when the sites input is being set', () => {
    expect([component.sortedSites[0].id, component.sortedSites[1].id, component.sortedSites[2].id]).toEqual([
      '2',
      '3',
      '1',
    ]);
  });

  it('onContactSelectorFooterOut should set isMouseOnContactSelectorFooter on false when the mouse is moved off the footer', () => {
    component.isMouseOnSiteSelectorFooter = true;
    component.onSiteSelectorFooterOut();
    expect(component.isMouseOnSiteSelectorFooter).toEqual(false);
  });

  it('onContactSelectorFooterHover should set isMouseOnContactSelectorFooter on true when the mouse is on the footer', () => {
    component.isMouseOnSiteSelectorFooter = false;
    component.onSiteSelectorFooterHover();
    expect(component.isMouseOnSiteSelectorFooter).toEqual(true);
  });

  it('should set the isMouseOnSiteSelectorFooter variable to false when creating the component ', () => {
    expect(component.isMouseOnSiteSelectorFooter).toBe(false);
  });

  it('onAdd should reset the siteSelectForm for single selection', () => {
    const addedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.siteSelectForm.get('selectedSitesFormControl').setValue(sites);
    const spyFormReset = spyOn(component.siteSelectForm, 'reset');
    component.allowMultipleSelection = false;
    fixture.detectChanges();

    component.onAdd(addedSite);

    expect(spyFormReset).toHaveBeenCalledTimes(1);
  });

  it('onAdd should not reset the siteSelectForm for multiple selection', () => {
    const addedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.siteSelectForm.get('selectedSitesFormControl').setValue(sites);
    const spyFormReset = spyOn(component.siteSelectForm, 'reset');
    component.allowMultipleSelection = true;
    fixture.detectChanges();

    component.onAdd(addedSite);

    expect(spyFormReset).toHaveBeenCalledTimes(0);
  });

  it('onAdd should set the siteSelectForm to the newly added value for single selection', () => {
    const expectedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.siteSelectForm.get('selectedSitesFormControl').setValue(sites);
    const expectedFormLenght = 1;
    component.allowMultipleSelection = false;
    fixture.detectChanges();

    component.onAdd(expectedSite);
    const result: Site[] = component.siteSelectForm.get('selectedSitesFormControl').value;

    expect(result.length).toEqual(expectedFormLenght);
    expect(result[0]).toEqual(expectedSite);
  });

  it('onAdd should not change selection for multiple selection', () => {
    const expectedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.siteSelectForm.get('selectedSitesFormControl').setValue(sites);
    component.allowMultipleSelection = true;
    fixture.detectChanges();

    component.onAdd(expectedSite);
    const result: Site[] = component.siteSelectForm.get('selectedSitesFormControl').value;

    expect(result).toEqual(sites);
  });

  it('onAdd should emit the selectedSiteChange for single selection', () => {
    const addedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.allowMultipleSelection = false;
    const spySitesChanged = spyOn(component.selectedSiteChange, 'emit');

    component.onAdd(addedSite);

    expect(spySitesChanged).toHaveBeenCalledTimes(1);
    expect(spySitesChanged).toHaveBeenCalledWith([addedSite] as Site[]);
  });

  it('onAdd should not emit the selectedSiteChange for multiple selection', () => {
    const addedSite: Site = {
      id: 'Id',
      name: 'Ploiesti',
      addressLine1: 'AddLine1',
      addressLine2: 'AddLine2',
      city: 'City',
      stateProvince: 'Region',
      postalCode: 'Zip',
      country: 'FR',
    };
    component.allowMultipleSelection = true;
    const spySitesChanged = spyOn(component.selectedSiteChange, 'emit');

    component.onAdd(addedSite);

    expect(spySitesChanged).toHaveBeenCalledTimes(0);
  });

  it('should set a site in the form if the site is received as input', () => {
    const control=new FormControl(null);
    control.setValue([site]);
    const spyFormReset = spyOn(component.siteSelectForm, 'reset');
    const spyFormGet = spyOn(component.siteSelectForm, 'get').and.returnValue(control);
    const spyFormControl = spyOn(component.siteSelectForm.get('selectedSitesFormControl'), 'setValue');

    component.selectedSite = site;

    expect(spyFormReset).toHaveBeenCalledTimes(1);
    expect(spyFormGet).toHaveBeenCalledTimes(2);
    expect(spyFormControl).toHaveBeenCalledWith([site]);
  });

  it('should have no site selected in the form if no site is received as input', () => {
    const spyFormReset = spyOn(component.siteSelectForm, 'reset');
    const spyFormGet = spyOn(component.siteSelectForm, 'get');

    component.selectedSite = null;

    expect(spyFormReset).toHaveBeenCalledTimes(1);
    expect(spyFormGet).not.toHaveBeenCalled();
  });

  using
    .cases(null, undefined)
    .it('should have no site selected in the form if invalid value for siteSelectForm', (siteSelectForm) => {
      const spyFormReset = spyOn(component.siteSelectForm, 'reset');
      component.siteSelectForm = siteSelectForm;

      component.selectedSite = site;

      expect(spyFormReset).not.toHaveBeenCalled();
    });

  using
    .cases(null, undefined)
    .it(
      'should have no site selected in the form if invalid value for selectedSitesFormControl',
      (selectedSitesFormControl) => {
        selectedSitesFormControl = spyOn(component.siteSelectForm, 'get');
        const spyFormReset = spyOn(component.siteSelectForm, 'reset');

        component.selectedSite = site;

        expect(spyFormReset).toHaveBeenCalledTimes(1);
        expect(selectedSitesFormControl).toHaveBeenCalledTimes(1);
        expect(component.selectedSite).toBeUndefined();
      }
  );

  it('onSelectionChanged should emit selected sites for multiple selection', () => {
    const spyContactsChanged = spyOn(component.selectedSiteChange, 'emit');
    component.allowMultipleSelection = true;

    component.onSelectionChanged(sites);

    expect(spyContactsChanged).toHaveBeenCalledWith(sites);
  });

  it('onSelectionChanged should not emit selected sites for single selection', () => {
    const spyContactsChanged = spyOn(component.selectedSiteChange, 'emit');
    component.allowMultipleSelection = false;

    component.onSelectionChanged(sites);

    expect(spyContactsChanged).toHaveBeenCalledTimes(0);
  });

  it('onSelectionChanged should emit empty array when clearing selection', () => {
    const clearInput = [];
    const spyContactsChanged = spyOn(component.selectedSiteChange, 'emit');
    component.allowMultipleSelection = false;

    component.onSelectionChanged(clearInput);

    expect(spyContactsChanged).toHaveBeenCalledTimes(1);
    expect(spyContactsChanged).toHaveBeenCalledWith(clearInput);
  });
});
