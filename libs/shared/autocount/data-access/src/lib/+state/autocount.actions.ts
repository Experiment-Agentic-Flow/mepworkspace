import { SearchResult, SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { createAction, props } from '@ngrx/store';

export const loadSearches = createAction('[Autocount] Load Searches', (drawingUrl: string) => ({ drawingUrl }));

export const createPatternSearch = createAction('[Autocount] Create Search', (template: SearchTemplate) => ({
  template,
}));

export const loadSearchesSuccess = createAction(
  '[Autocount] Load Autocount Success',
  (payload: { drawingUrl: string; searchResults: SearchResult[] }) => payload
);

export const loadSearchesFailure = createAction('[Autocount] Load Autocount Failure', props<{ error: any }>());

export const createSearchesFailure = createAction('[Autocount] Create Autocount Failure', props<{ error: any }>());
