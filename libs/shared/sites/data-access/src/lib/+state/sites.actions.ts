import { createAction, props } from '@ngrx/store';
import { Site } from '@hcworkspace/data-models/contract-management-models';

export enum SitesActionTypes {
  LoadSites = '[Sites] Load Sites',
  LoadSitesSuccess = '[Sites] Load Sites Success',
  LoadSitesFailure = '[Sites] Load Sites Failure',

  SaveSite = '[Sites] Save Site',
  SaveSiteSuccess = '[Sites] Save Site Success',
  SaveSiteFailure = '[Sites] Save Site Failure',

  DeleteSite = '[Sites] Delete Site',
  DeleteSiteSuccess = '[Sites] Delete Site Success',
  DeleteSiteFailure = '[Sites] Delete Site Failure',

  OpenPanel = '[Sites] Open Panel',
  ClosePanel = '[Sites] Close Panel',
}

export const loadSites = createAction(SitesActionTypes.LoadSites);

export const loadSitesSuccess = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

export const loadSitesFailure = createAction(SitesActionTypes.LoadSitesFailure);

export const saveSite = createAction(SitesActionTypes.SaveSite, props<{ payload: Site }>());

export const saveSiteSuccess = createAction(SitesActionTypes.SaveSiteSuccess, props<{ payload: Site }>());

export const saveSiteFailure = createAction(SitesActionTypes.SaveSiteFailure);

export const deleteSite = createAction(SitesActionTypes.DeleteSite, props<{ payload: string }>());

export const deleteSiteSuccess = createAction(SitesActionTypes.DeleteSiteSuccess, props<{ payload: string }>());

export const deleteSiteFailure = createAction(SitesActionTypes.DeleteSiteFailure);

export const openPanel = createAction(SitesActionTypes.OpenPanel);

export const closePanel = createAction(SitesActionTypes.ClosePanel);
