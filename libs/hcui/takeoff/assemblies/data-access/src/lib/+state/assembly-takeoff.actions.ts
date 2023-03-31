import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

export const takeoffCommitted = createAction('[Assembly Takeoff] Committed');

export const contentSelected = createAction('[Assembly Takeoff] Content Selected', props<{ catalog: string, itemId: string }>());

export const contentDetailsLoaded = createAction('[Assembly Takeoff] Content Details Loaded', props<{ content: ContentItem }>());