import { createAction, props } from '@ngrx/store';
import { Site } from '../models/site';

export enum SitesActionTypes {
  LoadSites = '[Sites] Load Sites',
  LoadSitesSuccess = '[Sites] Load Sites Success',
  LoadSitesFailure = '[Sites] Load Sites Failure'
}

export const loadSites = createAction(SitesActionTypes.LoadSites);

export const loadSitesSuccess = createAction(SitesActionTypes.LoadSitesSuccess, props<{ payload: Site[] }>());

export const loadSitesFailure = createAction(SitesActionTypes.LoadSitesFailure);
