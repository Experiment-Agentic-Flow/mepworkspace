import { SitesState } from './sites.reducer';
import { SitesFacade } from './sites.facade';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { sitesQuery } from './sites.selectors';
import { EMPTY, of } from 'rxjs';
import { deleteSite, loadSites, saveSite, openPanel, closePanel } from './sites.actions';

describe('SitesFacade', () => {
  const initialState: SitesState = {
    sites: [],
    loadedSitesStatus: false,
    isBusy: false,
    isPanelOpen: false,
    siteFormAlteredStatus: false,
  };

  const testSites: Site[] = [
    {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    },
    {
      id: '5000',
      name: '__Test2__',
      addressLine1: '__TestAddressLine12__',
      addressLine2: '__TestAddressLine22__',
      city: '__TestCity2__',
      country: '__TestCountry2__',
      stateProvince: '__TestProvince2__',
      postalCode: '__TestPostalCode2__',
    },
  ];

  const testSite: Site = {
    id: '2000',
    name: '__Test1__',
    addressLine1: '__TestAddressLine1__',
    addressLine2: '__TestAddressLine12__',
    city: '__TestCity1__',
    country: '__TestCountry1__',
    stateProvince: '__TestProvince1__',
    postalCode: '__TestPostalCode1__',
  };

  let store: MockStore<SitesState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SitesFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SitesState>;
  });

  it('sites$ should return the sites loaded', () => {
    const dummySites: Site[] = testSites;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === sitesQuery.getSites) {
        return of(dummySites);
      }
      return EMPTY;
    });
    const facade = new SitesFacade(store);
    let sites = [];
    facade.sites$.subscribe((receivedSites) => (sites = receivedSites));
    expect(sites).toEqual(dummySites);
  });

  it('isBusy$ is updated with the busy status from the store', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === sitesQuery.getStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new SitesFacade(store);
    let isBusy = false;
    facade.isBusy$.subscribe((receivedSitesStatus) => (isBusy = receivedSitesStatus));
    expect(isBusy).toEqual(true);
  });

  it('loadedSitesStatus$ should return true if sites are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === sitesQuery.getLoadedSitesStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new SitesFacade(store);
    let loadedSitesStatus = false;
    facade.loadedSitesStatus$.subscribe((receivedSitesLoadStatus) => (loadedSitesStatus = receivedSitesLoadStatus));
    expect(loadedSitesStatus).toEqual(true);
  });

  it('loadSites should dispatch a LoadSites action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const facade = new SitesFacade(store);

    facade.loadSites();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(loadSites());
  });

  it('saveSite() should dispatch save site action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new SitesFacade(store);
    const site: Site = testSite;

    facade.saveSite(site);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(saveSite({ payload: site }));
  });

  it('deleteSite() shoud dispatch a delete site action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const facade = new SitesFacade(store);
    const siteId = 'id';

    facade.deleteSite(siteId);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(deleteSite({ payload: siteId }));
  });

  it('openPanel() shoud dispatch a open panel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new SitesFacade(store);

    facade.openPanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(openPanel());
  });

  it('closePanel() shoud dispatch a close panel action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const facade = new SitesFacade(store);

    facade.closePanel();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(closePanel());
  });

  it('isPanelOpen$ is updated with the panel status from the store', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === sitesQuery.getStatusPanel) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new SitesFacade(store);

    let isPanelOpen;
    facade.isPanelOpen$.subscribe((receivedStatus) => (isPanelOpen = receivedStatus));

    expect(isPanelOpen).toEqual(true);
  });

  it('siteFormAlteredStatus$ is updated with the form status from the store', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === sitesQuery.getSiteFormAlteredStatus) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new SitesFacade(store);

    let siteFormAlteredStatus;
    facade.siteFormAlteredStatus$.subscribe((receivedStatus) => (siteFormAlteredStatus = receivedStatus));

    expect(siteFormAlteredStatus).toEqual(true);
  });
});
