import { createAction, props } from '@ngrx/store';
import { Site } from '../models/site';

export enum SitesActionTypes {
  LoadSites = '[Sites] Load Sites',
  LoadSitesSuccess = '[Sites] Load Sites Success',
  LoadSitesFailure = '[Sites] Load Sites Failure',

  SaveSite = '[Sites] Save Site',
  SaveSiteSuccess = '[Sites] Save Site Success',
  SaveSiteFailure = '[Sites] Save Site Failure'
}

export const loadSites = createAction(SitesActionTypes.LoadSites);

export const loadSitesSuccess = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

export const loadSitesFailure = createAction(SitesActionTypes.LoadSitesFailure);

export const saveSite = createAction(SitesActionTypes.SaveSite, props<{ payload: Site }>());

export const saveSiteSuccess = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

export const saveSiteFailure = createAction(SitesActionTypes.SaveSiteFailure);
