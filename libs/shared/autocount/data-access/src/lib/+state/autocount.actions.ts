import { Count, SearchResult, SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { createAction, props } from '@ngrx/store';

export const loadSearches = createAction('[Autocount] Load Searches', (drawingUrl: string) => ({ drawingUrl }));
export const loadSearchesSuccess = createAction(
  '[Autocount] Load Searches Success',
  (payload: { drawingUrl: string; searchResults: SearchResult[] }) => payload
);
export const loadSearchesFailure = createAction('[Autocount] Load Searches Failure', props<{ error: any }>());

export const createPatternSearch = createAction('[Autocount] Create Search', (template: SearchTemplate) => ({
  template,
}));
export const createPatternSearchFailure = createAction('[Autocount] Create Search Failure', props<{ error: any }>());

export const deletePatternSearch = createAction('[Autocount] Delete Search', (searchId: string) => ({
  searchId,
}));
export const deletePatternSearchSuccess = createAction('[Autocount] Delete Search Success', (searchId: string) => ({
  searchId,
}));
export const deletePatternSearchFailure = createAction(
  '[Autocount] Delete Search Failure',
  props<{ searchId: string; error: any }>()
);
export const deletePatternSubSearch = createAction(
  '[Autocount] Delete Sub Search',
  (searchId: string, subSearchId: string) => ({
    searchId,
    subSearchId,
  })
);
export const deletePatternSubSearchSuccess = createAction(
  '[Autocount] Delete Sub Search Success',
  (searchId: string, subSearchId: string) => ({
    searchId,
    subSearchId,
  })
);
export const deletePatternSubSearchFailure = createAction(
  '[Autocount] Delete Sub Search Failure',
  props<{ searchId: string; subSearchId: string; error: any }>()
);
export const repeatSearches = createAction(
  '[Autocount] Repeat Searches',
  (searchIds: string[], targets: { fileUrl: string }[]) => ({
    searchIds,
    targets,
  })
);
export const repeatSearchesSuccess = createAction(
  '[Autocount] Repeat Searches Success',
  (searchIds: string[], targets: { fileUrl: string }[]) => ({
    searchIds,
    targets,
  })
);
export const repeatSearchesFailure = createAction(
  '[Autocount] Repeat Searches Failure',
  props<{ searchIds: string[]; targets: { fileUrl: string }[]; error: any }>()
);

export const setSelectedSearchId = createAction(
  '[Autocount] Set Selected Search Id',
  (payload: { searchId: string; subSearchId?: string }) => payload
);

export const setTranslationLoaded = createAction(
  '[Autocount] Set Translation Loaded',
  (isTranslationLoaded: boolean) => ({
    isTranslationLoaded,
  })
);

export const changeMatchSelection = createAction(
  '[Autocount] Change Match Selection',
  (payload: { className: string; isSelected: boolean; searchId: string; subSearchId?: string }) => payload
);

export const changeMatchSelectionByConfidence = createAction(
  '[Autocount] Change Match Selection by confidence',
  (payload: { confidence: number; searchId: string; subSearchId?: string }) => payload
);

export const deletePatternSearchMatches = createAction(
  '[Autocount] Delete Matches',
  (searchId: string, matches: string[]) => ({
    searchId,
    matches,
  })
);

export const deletePatternSearchMatchesSuccess = createAction(
  '[Autocount] Delete Matches Success',
  (searchId: string, matches: string[]) => ({
    searchId,
    matches,
  })
);
export const deletePatternSearchMatchesFailure = createAction(
  '[Autocount] Delete Matches Failure',
  props<{ searchId: string; matches: string[]; error: any }>()
);

export const updateCounts = createAction(
  '[Autocount] Update Counts',
  (payload: { drawingUrl: string; counts: Count[] }) => payload
);

export const updateCountsSuccess = createAction(
  '[Autocount] Update Counts Success',
  props<{ searchResults: SearchResult[] }>()
);

export const updateCountsFailure = createAction('[Autocount] Update Counts Failure', props<{ error: any }>());
