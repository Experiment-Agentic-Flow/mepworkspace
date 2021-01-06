import { createAction, props } from '@ngrx/store';
import { Site } from '../models/site';
import { deleteSiteSuccess, SitesActionTypes } from './sites.actions';
import { SitesState, sitesReducer } from './sites.reducer';

describe('Sites Reducer', () => {
  let initialState: SitesState;

  beforeEach(() => {
    initialState = {
      sites: [],
      loadedSitesStatus: undefined,
      isBusy: false
    };
  });

  it('LoadSitesSuccess - should load successfully the sites', () => {
    const dummySites: Site[] = [
      {
        id: '2000',
        name: '__Test1__',
        addressLine1: '__TestAddressLine1__',
        addressLine2: '__TestAddressLine12__',
        city: '__TestCity1__',
        country: '__TestCountry1__',
        stateProvince: '__TestProvince1__',
        postalCode: '__TestPostalCode1__'
      },
      {
        id: '5000',
        name: '__Test2__',
        addressLine1: '__TestAddressLine12__',
        addressLine2: '__TestAddressLine22__',
        city: '__TestCity2__',
        country: '__TestCountry2__',
        stateProvince: '__TestProvince2__',
        postalCode: '__TestPostalCode2__'
      }
    ];
    const loadSitesSuccessAction = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

    const newState = sitesReducer(initialState, loadSitesSuccessAction({ payload: dummySites }));

    expect(newState).toEqual({ ...initialState, sites: dummySites, loadedSitesStatus: true });
  });

  it('LoadSitesFailure - should fail the load of sites', () => {
    const loadSitesFailureAction = createAction(SitesActionTypes.LoadSitesFailure);

    const newState = sitesReducer(initialState, loadSitesFailureAction());
    expect(newState).toEqual({ ...initialState, loadedSitesStatus: false });
  });

  it('SaveSite - should update status to busy', ()=>{
    const saveSiteAction = createAction(SitesActionTypes.SaveSite);

    const newState= sitesReducer(initialState, saveSiteAction);

    expect(newState).toEqual({...initialState, isBusy:true});
  });

  it('SaveSiteSuccess - should update sites list when a new site is created', ()=>{
    const newSite:Site={
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__'
    }
    initialState.isBusy = true;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

    const newState= sitesReducer(initialState, saveSiteSuccessAction({ payload: newSite }));

    expect(newState).toEqual({...initialState, sites:updatedSitesList, isBusy:false})
  });

  it('SaveSiteSuccess - should update sites list when an existent site is updated', ()=>{
    const site:Site={
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__'
    }
    const siteNotUpdated:Site={
      id: '3000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__'
    }
    initialState.sites.push(site);
    initialState.sites.push(siteNotUpdated);
    initialState.isBusy = true;
    const saveSiteSuccessAction = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());
    site.name='__ModifiedName__';
    const updatedSitesList = initialState.sites.map(item=>(item.id===site.id? site:item));

    const newState= sitesReducer(initialState, saveSiteSuccessAction({ payload: site }));

    expect(newState).toEqual({...initialState, sites:updatedSitesList, isBusy:false})
  });

  it('SaveSiteFailure - should not update sites list and put the busy status on false', () => {
    const newSite:Site={
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__'
    }
    initialState.isBusy = true;
    const updatedSitesList = [...initialState.sites, newSite];
    const saveSiteFailureAction = createAction(SitesActionTypes.SaveSiteFailure);

    const newState = sitesReducer(initialState, saveSiteFailureAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
    expect(newState).not.toEqual({ ...initialState, sites:updatedSitesList });
  });

  it('DeleteSitesSuccess - should update the site list when then site has been successfuly deleted', ()=>{
    const siteToBeDeleted: Site = {
      id: '2000',
      name: '__Test1__',
      addressLine1: '__TestAddressLine1__',
      addressLine2: '__TestAddressLine12__',
      city: '__TestCity1__',
      country: '__TestCountry1__',
      stateProvince: '__TestProvince1__',
      postalCode: '__TestPostalCode1__'
    };

    const siteToPersist: Site = {
      id: '3000',
      name: '__DummyTest1__',
      addressLine1: '__DummyTestAddressLine1__',
      addressLine2: '__DummyTestAddressLine12__',
      city: '__DummyTestCity1__',
      country: '__DummyTestCountry1__',
      stateProvince: '__DummyTestProvince1__',
      postalCode: '__DummyTestPostalCode1__'
    };
    const initialSites: Site[] = [siteToBeDeleted, siteToPersist];
    const sitesAfterDelete = [siteToPersist];
    initialState.isBusy = true;
    initialState.sites = initialSites;

    const newState = sitesReducer(initialState, deleteSiteSuccess({ payload: siteToBeDeleted.id }));
    expect(newState).toEqual({ ...initialState, sites: sitesAfterDelete, isBusy: false });
  });

  it('DeleteSite - should update status to busy', ()=>{
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSite);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isBusy: true });
  });

  it('DeleteSiteFail - should put the busy status on false', () => {
    initialState.isBusy = true;
    const deleteSiteAction = createAction(SitesActionTypes.DeleteSiteFailure);

    const newState = sitesReducer(initialState, deleteSiteAction);

    expect(newState).toEqual({ ...initialState, isBusy: false });
  });
});


