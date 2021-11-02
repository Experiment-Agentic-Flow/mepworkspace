import { SearchResult, SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { createAction, props, union } from '@ngrx/store';

export const loadSearchResults = createAction('[Autocount] Load Searches', (drawingUrl: string) => ({ drawingUrl }));

export const createPatternSearch = createAction('[Autocount] Create Search', (template: SearchTemplate) => ({
  template,
}));

export const loadAutocountSuccess = createAction(
  '[Autocount] Load Autocount Success',
  (payload: { drawingUrl: string; searchResults: SearchResult[] }) => payload
);

export const loadAutocountFailure = createAction('[Autocount] Load Autocount Failure', props<{ error: any }>());

const allAnnotationActions = union({
  loadSearchResults,
  loadAutocountSuccess,
  loadAutocountFailure,
});

export type AutocountActionsUnion = typeof allAnnotationActions;
