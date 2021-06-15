import { createAction, props } from '@ngrx/store';
import { Site } from '@hcworkspace/data-models/estimate-models';
import { closePanel, deleteSiteSuccess, SitesActionTypes } from './sites.actions';
import { SitesState, sitesReducer } from './sites.reducer';

describe('Sites Reducer', () => {
  let initialState: SitesState;

  beforeEach(() => {
    initialState = {
      sites: [],
      loadedSitesStatus: undefined,
      isBusy: false,
      isPanelOpen: false,
      siteFormAlteredStatus: false,
    };
  });

  it('LoadSitesSuccess - should load successfully the sites', () => {
    initialState.loadedSitesStatus = true;
    const dummySites: Site[] = [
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
    const loadSitesSuccessAction = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

    const newState = sitesReducer(initialState, loadSitesSuccessAction({ payload: dummySites }));

    expect(newState).toEqual({ ...initialState, sites: dummySites });
  });

  it('LoadSitesSuccess - should set loadedSitesStatus to true', () => {
    const dummySites: Site[] = [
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
    initialState.loadedSitesStatus = false;
    initialState.sites = dummySites;
    initialState.siteFormAlteredStatus = false;
    const loadSitesSuccessAction = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

    const newState = sitesReducer(initialState, loadSitesSuccessAction({ payload: dummySites }));

    expect(newState).toEqual({ ...initialState, loadedSitesStatus: true });
  });

  it('LoadSitesSuccess - should set siteFormAlteredStatus to true', () => {
    const dummySites: Site[] = [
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
    initialState.loadedSitesStatus = true;
    initialState.sites = dummySites;
    initialState.siteFormAlteredStatus = true;
    const loadSitesSuccessAction = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

    const newState = sitesReducer(initialState, loadSitesSuccessAction({ payload: dummySites }));

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('LoadSitesFailure - should fail the load of sites', () => {
    initialState.loadedSitesStatus = true;
    initialState.siteFormAlteredStatus = false;
    const loadSitesFailureAction = createAction(SitesActionTypes.LoadSitesFailure);

    const newState = sitesReducer(initialState, loadSitesFailureAction());
    expect(newState).toEqual({ ...initialState, loadedSitesStatus: false });
  });

  it('LoadSitesFailure - should set siteFormAlteredStatus to false', () => {
    initialState.siteFormAlteredStatus = true;
    initialState.loadedSitesStatus = false;
    const loadSitesFailureAction = createAction(SitesActionTypes.LoadSitesFailure);

    const newState = sitesReducer(initialState, loadSitesFailureAction());
    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('SaveSite - should update status to busy', () => {
    const saveSiteAction = createAction(SitesActionTypes.SaveSite);
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;

    const newState = sitesReducer(initialState, saveSiteAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('SaveSite - should update panel status to open', () => {
    const saveSiteAction = createAction(SitesActionTypes.SaveSite);
    initialState.isBusy = true;
    initialState.siteFormAlteredStatus = false;

    const newState = sitesReducer(initialState, saveSiteAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('SaveSite - should set siteFormAlteredStatus to false', () => {
    const saveSiteAction = createAction(SitesActionTypes.SaveSite);
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;

    const newState = sitesReducer(initialState, saveSiteAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('SaveSiteSuccess - should update sites list when a new site is created', () => {
    const newSite: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    initialState.isBusy = false;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = true;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

    const newState = sitesReducer(initialState, saveSiteSuccessAction({ payload: newSite }));

    expect(newState).toEqual({ ...initialState, sites: updatedSitesList });
  });

  it('SaveSiteSuccess - should set isBusy to false', () => {
    const newSite: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    initialState.isBusy = true;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = true;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

    const newState = sitesReducer(initialState, saveSiteSuccessAction({ payload: newSite }));

    expect(newState).toEqual({ ...initialState, sites: updatedSitesList, isBusy: false });
  });

  it('SaveSiteSuccess - should set panel status to false', () => {
    const newSite: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    initialState.isBusy = false;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

    const newState = sitesReducer(initialState, saveSiteSuccessAction({ payload: newSite }));

    expect(newState).toEqual({ ...initialState, sites: updatedSitesList, isPanelOpen: false });
  });

  it('SaveSiteSuccess - should set siteFormAlteredStatus to true', () => {
    const newSite: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    initialState.isBusy = false;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = false;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

    const newState = sitesReducer(initialState, saveSiteSuccessAction({ payload: newSite }));

    expect(newState).toEqual({ ...initialState, sites: updatedSitesList, siteFormAlteredStatus: true });
  });

  it('SaveSiteSuccess - should update sites list when an existent site is updated', () => {
    const site: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    const siteNotUpdated: Site = {
      id: '3000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };
    initialState.sites.push(site);
    initialState.sites.push(siteNotUpdated);
    initialState.isBusy = false;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = true;
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());
    site.name = '__ModifiedName__';
    const updatedSitesList = initialState.sites.map((item) => (item.id === site.id ? site : item));

    const newState = sitesReducer(initialState, saveSiteSuccessAction({ payload: site }));

    expect(newState).toEqual({ ...initialState, sites: updatedSitesList });
  });

  it('SaveSiteFailure - should not update sites list', () => {
    initialState.isBusy = false;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const saveSiteFailureAction = createAction(SitesActionTypes.SaveSiteFailure);

    const newState = sitesReducer(initialState, saveSiteFailureAction);

    expect(newState).toEqual({ ...initialState });
  });

  it('SaveSiteFailure - should set the busy status to false', () => {
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const saveSiteFailureAction = createAction(SitesActionTypes.SaveSiteFailure);

    const newState = sitesReducer(initialState, saveSiteFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
  });

  it('SaveSiteFailure - should set the panel status to true', () => {
    initialState.isBusy = false;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = false;
    const saveSiteFailureAction = createAction(SitesActionTypes.SaveSiteFailure);

    const newState = sitesReducer(initialState, saveSiteFailureAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('SaveSiteFailure - should set siteFormAlteredStatus to false', () => {
    initialState.isBusy = false;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;
    const saveSiteFailureAction = createAction(SitesActionTypes.SaveSiteFailure);

    const newState = sitesReducer(initialState, saveSiteFailureAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('DeleteSitesSuccess - should update the site list when then site has been successfuly deleted', () => {
    const siteToBeDeleted: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };

    const siteToPersist: Site = {
      id: '3000',
      name: '__DummyTest1__',
      addressLine1: '__DummyTestAddressLine1__',
      addressLine2: '__DummyTestAddressLine12__',
      city: '__DummyTestCity1__',
      country: '__DummyTestCountry1__',
      stateProvince: '__DummyTestProvince1__',
      postalCode: '__DummyTestPostalCode1__',
    };
    const initialSites: Site[] = [siteToBeDeleted, siteToPersist];
    const sitesAfterDelete = [siteToPersist];
    initialState.isBusy = true;
    initialState.sites = initialSites;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;

    const newState = sitesReducer(initialState, deleteSiteSuccess({ payload: siteToBeDeleted.id }));
    expect(newState).toEqual({ ...initialState, sites: sitesAfterDelete, isBusy: false, isPanelOpen: false });
  });

  it('DeleteSitesSuccess - should set isBusy to false', () => {
    const siteToBeDeleted: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };

    const siteToPersist: Site = {
      id: '3000',
      name: '__DummyTest1__',
      addressLine1: '__DummyTestAddressLine1__',
      addressLine2: '__DummyTestAddressLine12__',
      city: '__DummyTestCity1__',
      country: '__DummyTestCountry1__',
      stateProvince: '__DummyTestProvince1__',
      postalCode: '__DummyTestPostalCode1__',
    };
    const initialSites: Site[] = [siteToBeDeleted, siteToPersist];
    const sitesAfterDelete = [siteToPersist];
    initialState.isBusy = true;
    initialState.sites = initialSites;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = true;

    const newState = sitesReducer(initialState, deleteSiteSuccess({ payload: siteToBeDeleted.id }));
    expect(newState).toEqual({ ...initialState, sites: sitesAfterDelete, isBusy: false });
  });

  it('DeleteSitesSuccess - should set isPanelOpen to false', () => {
    const siteToBeDeleted: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };

    const siteToPersist: Site = {
      id: '3000',
      name: '__DummyTest1__',
      addressLine1: '__DummyTestAddressLine1__',
      addressLine2: '__DummyTestAddressLine12__',
      city: '__DummyTestCity1__',
      country: '__DummyTestCountry1__',
      stateProvince: '__DummyTestProvince1__',
      postalCode: '__DummyTestPostalCode1__',
    };
    const initialSites: Site[] = [siteToBeDeleted, siteToPersist];
    const sitesAfterDelete = [siteToPersist];
    initialState.isBusy = false;
    initialState.sites = initialSites;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;

    const newState = sitesReducer(initialState, deleteSiteSuccess({ payload: siteToBeDeleted.id }));
    expect(newState).toEqual({ ...initialState, sites: sitesAfterDelete, isPanelOpen: false });
  });

  it('DeleteSitesSuccess - should set siteFormAlteredStatus to true', () => {
    const siteToBeDeleted: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__',
    };

    const siteToPersist: Site = {
      id: '3000',
      name: '__DummyTest1__',
      addressLine1: '__DummyTestAddressLine1__',
      addressLine2: '__DummyTestAddressLine12__',
      city: '__DummyTestCity1__',
      country: '__DummyTestCountry1__',
      stateProvince: '__DummyTestProvince1__',
      postalCode: '__DummyTestPostalCode1__',
    };
    const initialSites: Site[] = [siteToBeDeleted, siteToPersist];
    const sitesAfterDelete = [siteToPersist];
    initialState.isBusy = false;
    initialState.sites = initialSites;
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = false;

    const newState = sitesReducer(initialState, deleteSiteSuccess({ payload: siteToBeDeleted.id }));
    expect(newState).toEqual({ ...initialState, sites: sitesAfterDelete, siteFormAlteredStatus: true });
  });

  it('DeleteSite - should update status to busy', () => {
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSite);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('DeleteSite - should set the isPanelOpen to true', () => {
    initialState.isBusy = true;
    initialState.siteFormAlteredStatus = false;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSite);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('DeleteSite - should set siteFormAlteredStatus to false', () => {
    initialState.isPanelOpen = true;
    initialState.isBusy = true;
    initialState.siteFormAlteredStatus = true;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSite);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('DeleteSiteFail - should put the busy status on false', () => {
    initialState.isBusy = true;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSiteFailure);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
  });

  it('DeleteSiteFail - should set the isPanelOpen to true', () => {
    initialState.isBusy = false;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSiteFailure);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('DeleteSiteFail - should set the siteFormAlteredStatus to false', () => {
    initialState.isBusy = false;
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSiteFailure);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('OpenPanel - should set the panel status to true', () => {
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = false;
    const openPanelAction = createAction(SitesActionTypes.OpenPanel);

    const newState = sitesReducer(initialState, openPanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: true });
  });

  it('OpenPanel - should set the siteFormAlteredStatus to false', () => {
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = true;
    const openPanelAction = createAction(SitesActionTypes.OpenPanel);

    const newState = sitesReducer(initialState, openPanelAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });

  it('ClosePanel - should set the panel status to false', () => {
    initialState.isPanelOpen = true;
    initialState.siteFormAlteredStatus = false;
    const closePanelAction = createAction(SitesActionTypes.ClosePanel);

    const newState = sitesReducer(initialState, closePanelAction);

    expect(newState).toEqual({ ...initialState, isPanelOpen: false });
  });

  it('ClosePanel - should set the siteFormAlteredStatus to false', () => {
    initialState.isPanelOpen = false;
    initialState.siteFormAlteredStatus = true;
    const closePanelAction = createAction(SitesActionTypes.ClosePanel);

    const newState = sitesReducer(initialState, closePanelAction);

    expect(newState).toEqual({ ...initialState, siteFormAlteredStatus: false });
  });
});
