import { Site } from '@hcworkspace/shared/platform/mep-sites/model';
import { sitesQuery } from './sites.selectors';

describe('Sites Selectors', () => {
  let storeState: any = null;
  beforeEach(() => {
    storeState = {
      sites: {
        sites: [],
        loadedSitesStatus: false,
        isBusy: false,
        isPanelOpen: false,
        siteFormAlteredStatus: false,
      },
    };
  });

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

  it('getSites() should return the current loaded sites', () => {
    const dummySites: Site[] = testSites;
    storeState.sites.sites = dummySites;
    const result = sitesQuery.getSites(storeState);
    expect(result).toEqual(dummySites);
  });

  it('getLoadedSitesStatus should return the current loaded sites status', () => {
    storeState.sites.loadedSitesStatus = true;
    const result = sitesQuery.getLoadedSitesStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatus should return the current operation status', () => {
    storeState.sites.isBusy = true;
    const result = sitesQuery.getStatus(storeState);
    expect(result).toEqual(true);
  });

  it('getStatusPanel should return the current panel status', () => {
    storeState.sites.isPanelOpen = true;

    const result = sitesQuery.getStatusPanel(storeState);

    expect(result).toEqual(true);
  });

  it('getSiteFormAlteredStatus should return the current alter action status', () => {
    storeState.sites.siteFormAlteredStatus = true;
    const result = sitesQuery.getSiteFormAlteredStatus(storeState);
    expect(result).toEqual(true);
  });
});
