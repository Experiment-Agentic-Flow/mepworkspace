import { createAction, props } from '@ngrx/store';
import { Site } from '../models/site';
import { SitesActionTypes } from './sites.actions';
import { reducer, initialSitesState, SitesState, sitesReducer } from './sites.reducer';

describe('Sites Reducer', () => {
  let initialState: SitesState;

  beforeEach(() => {
    initialState = {
      sites: [],
      loadedSitesStatus: false,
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
        stateProvinceRegion: '__TestProvince1__',
        zipPostalCode: '__TestPostalCode1__'
      },
      {
        id: '5000',
        name: '__Test2__',
        addressLine1: '__TestAddressLine12__',
        addressLine2: '__TestAddressLine22__',
        city: '__TestCity2__',
        country: '__TestCountry2__',
        stateProvinceRegion: '__TestProvince2__',
        zipPostalCode: '__TestPostalCode2__'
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
});
