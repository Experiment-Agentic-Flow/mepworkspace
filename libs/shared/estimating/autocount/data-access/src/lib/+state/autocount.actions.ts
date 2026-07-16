import {
  AIDetectionStatus,
  AiDrawing,
  AiScheduleItem,
  AISymbol,
  AISymbolsPatch,
  Count,
  CreateAISymbolsRequest,
  MatchSelection,
  PatternSearchArea,
  PatternSymbolCategory,
  PendingMissedSymbolsData,
  RepeatSearchOptions,
  RepeatSearchSource,
  RepeatSearchTarget,
  ResultsToDraw,
  SearchPatch,
  SearchResult,
  SearchTemplate,
  SecondarySearchArea,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { createAction, props } from '@ngrx/store';
import { AddMatchesRequest } from '../services/autocount.service';

export const saveStyleAndLayerId = createAction(
  '[Autocount] Save Style and Layer Id',
  (payload: { searchId: string; styleId: string; layerId: string }) => payload
);

export const toggleListingResults = createAction('[Autocount] Toggle Auto Count Results List');
export const closeContext = createAction('[Autocount] Close Context');
export const resetContext = createAction('[Autocount] Reset Context');

export const drawPrimarySearch = createAction('[Autocount] Draw Primary Search');
export const definePrimarySearch = createAction('[Autocount] Define Primary Search', (area: PatternSearchArea) => ({
  area,
}));

export const drawSecondarySearch = createAction(
  '[Autocount] Draw Secondary Search',
  (secondarySearchArea: SecondarySearchArea) => ({ secondarySearchArea })
);
export const defineSecondarySearch = createAction('[Autocount] Define Secondary Search', (area: PatternSearchArea) => ({
  area,
}));

export const defineRepeatSearch = createAction('[Autocount] Define Repeat Search');
export const editSearch = createAction('[Autocount] Edit Search');

export const loadSearches = createAction('[Autocount] Load Searches', (drawingUrl: string) => ({ drawingUrl }));
export const loadSearchesSuccess = createAction(
  '[Autocount] Load Searches Success',
  (payload: { drawingUrl: string; searchResults: SearchResult[] }) => payload
);
export const loadSearchesFailure = createAction('[Autocount] Load Searches Failure', props<{ error: any }>());

export const reloadSearches = createAction('[Autocount] Reload Searches');

export const createPatternSearch = createAction(
  '[Autocount] Create Search',
  (payload: { template: SearchTemplate; isV2: boolean }) => ({
    ...payload,
  })
);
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
  (searchIds: string[], targets: RepeatSearchTarget[]) => ({
    searchIds,
    targets,
  })
);
export const repeatSearchesSuccess = createAction(
  '[Autocount] Repeat Searches Success',
  (searchIds: string[], targets: RepeatSearchTarget[]) => ({
    searchIds,
    targets,
  })
);
export const repeatSearchesFailure = createAction(
  '[Autocount] Repeat Searches Failure',
  props<{ searchIds: string[]; targets: RepeatSearchTarget[]; error: any }>()
);

export const rerunSearch = createAction(
  '[Autocount] Rerun Search',
  (repeatSearchSource: RepeatSearchSource, fileUrl: string, options: RepeatSearchOptions) => ({
    repeatSearchSource,
    fileUrl,
    options,
  })
);
export const rerunSearchSuccess = createAction(
  '[Autocount] Rerun Search Success',
  (searchId: string, fileUrl: string) => ({
    searchId,
    fileUrl,
  })
);
export const rerunSearchFailure = createAction('[Autocount] Rerun Search Failure', props<{ error: any }>());

export const setSelectedSearchId = createAction('[Autocount] Set Selected Search Id', (searchId: string) => ({
  searchId,
}));

export const setTranslationLoaded = createAction(
  '[Autocount] Set Translation Loaded',
  (isTranslationLoaded: boolean) => ({
    isTranslationLoaded,
  })
);

export const updateSelectedMatches = createAction(
  '[Autocount] Update Selected Matches',
  props<{ selectedMatches: MatchSelection[] }>()
);

export const deletePatternSearchMatches = createAction(
  '[Autocount] Delete Matches',
  (searchId: string, matchClassNames: string[]) => ({
    searchId,
    matchClassNames,
  })
);

export const deleteSelectedMatches = createAction('[Autocount] Delete Selected Matches');

export const noSelectedMatchesToDelete = createAction('[Autocount] No Selected Matches To Delete');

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

export const patchSearch = createAction(
  '[Autocount] Patch Search',
  (payload: { searchId: string; patch: SearchPatch }) => payload
);
export const patchSearchSuccess = createAction(
  '[Autocount] Patch Search Success',
  (payload: { updatedSearch: SearchResult }) => payload
);
export const patchSearchFailure = createAction('[Autocount] Patch Search Failure', (error: any) => ({ error }));

export const patchSubSearch = createAction(
  '[Autocount] Patch Sub Search',
  (payload: { searchId: string; subSearchId: string; patch: SubSearchPatch }) => payload
);
export const patchSubSearchSuccess = createAction(
  '[Autocount] Patch Sub Search Success',
  (payload: { updatedSubSearch: SearchResult }) => payload
);
export const patchSubSearchFailure = createAction('[Autocount] Patch Sub Search Failure', (error: any) => ({ error }));

export const reviewOnDrawing = createAction('[AutoCount] Review On Drawing');

export const reviewInGrid = createAction('[AutoCount] Review In Grid');

export const review = createAction('[AutoCount] Review');

export const toggleAddingMissedSymbols = createAction('[AutoCount] Toggle Adding Missed Symbols');

export const pendingMissedSymbolsChanged = createAction(
  '[AutoCount] Missed Symbols Changed',
  (missedSymbols: PendingMissedSymbolsData['missedSymbols']) => ({ missedSymbols })
);

export const commitPendingMissedSymbols = createAction(
  '[AutoCount] Commit Pending Missed Symbols',
  (pendingMissedSymbols: PendingMissedSymbolsData, addMatchesRequest: AddMatchesRequest) => ({
    pendingMissedSymbols,
    addMatchesRequest,
  })
);

export const commitPendingMissedSymbolsSuccess = createAction('[AutoCount] Commit Pending Missed Symbols Success');

export const commitPendingMissedSymbolsFailure = createAction(
  '[AutoCount] Commit Pending Missed Symbols Failure',
  (error: any) => ({ error })
);

export const drawAndSaveSearchResults = createAction(
  '[AutoCount] Draw And Save Search Results',
  (payload: { resultsToDraw: ResultsToDraw }) => payload
);

export const runAIForSelectedDrawingsV2 = createAction(
  '[AutoCount] Run AI For Selected Drawings v2',
  (payload: {
    estimateId: string;
    drawingsUrls: AiDrawing[];
    categories: PatternSymbolCategory[];
    scheduleItems: AiScheduleItem[];
  }) => payload
);

export const runAIForSelectedDrawingsSuccess = createAction(
  '[AutoCount] Run AI For Selected Drawings Success',
  (payload: { drawings: AIDetectionStatus[] }) => payload
);

export const runAIForSelectedDrawingsFailure = createAction(
  '[AutoCount] Run AI For Selected Drawings Failure',
  (payload: { error: any }) => payload
);

export const loadDoneAIDetectionsForEstimate = createAction(
  '[AutoCount] Load Done AI Detections For Estimate',
  (estimateId: string) => ({ estimateId })
);

export const loadDoneAIDetectionsForEstimateSuccess = createAction(
  '[AutoCount] Load Done AI Detections For Estimate Success',
  (payload: { drawings: AIDetectionStatus[] }) => payload
);

export const loadDoneAIDetectionsForEstimateFailure = createAction(
  '[AutoCount] Load Done AI Detections For Estimate Failure',
  (payload: { error: any }) => payload
);

export const createAISymbols = createAction(
  '[AutoCount] Create AI Symbols',
  (payload: { createAISymbolsRequest: CreateAISymbolsRequest }) => payload
);
export const createAISymbolsSuccess = createAction('[AutoCount] Create AI Symbols Success');

export const createAISymbolsFailure = createAction(
  '[AutoCount] Create AI Symbols Failure',
  (payload: { error: any }) => payload
);

export const loadAISymbols = createAction('[AutoCount] Load AI Symbols');
export const loadAISymbolsSuccess = createAction(
  '[AutoCount] Load AI Symbols Success',
  (payload: { aiSymbols: AISymbol[] }) => payload
);
export const loadAISymbolsFailure = createAction(
  '[AutoCount] Load AI Symbols Failure',
  (payload: { error: any }) => payload
);

export const loadAISymbolCategories = createAction('[AutoCount] Load AI Symbol Categories');
export const loadAISymbolCategoriesSuccess = createAction(
  '[AutoCount] Load AI Symbol Categories Success',
  (payload: { aiSymbolCategories: PatternSymbolCategory[] }) => payload
);
export const loadAISymbolCategoriesFailure = createAction(
  '[AutoCount] Load AI Symbol Categories Failure',
  (payload: { error: any }) => payload
);

export const deleteAISymbols = createAction(
  '[AutoCount] Delete AI Symbols',
  (payload: { symbolIds: string[] }) => payload
);
export const deleteAISymbolsSuccess = createAction(
  '[AutoCount] Delete AI Symbols Success',
  (payload: { symbolIds: string[] }) => payload
);
export const deleteAISymbolsFailure = createAction(
  '[AutoCount] Delete AI Symbols Failure',
  (payload: { error: any }) => payload
);

export const patchAISymbols = createAction(
  '[AutoCount] Patch AI Symbols',
  (payload: { aiSymbolsPatch: AISymbolsPatch }) => payload
);
export const patchAISymbolsSuccess = createAction(
  '[AutoCount] Patch AI Symbols Success',
  (payload: { updatedAISymbols: AISymbol[] }) => payload
);
export const patchAISymbolsFailure = createAction(
  '[AutoCount] Patch AI Symbols Failure',
  (payload: { error: any }) => payload
);
