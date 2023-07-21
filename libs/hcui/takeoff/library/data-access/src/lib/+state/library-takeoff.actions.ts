import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { createAction, props } from '@ngrx/store';

export const sizeSelected = createAction('[Library Takeoff] Size Selected', props<{ size: string }>());

export const takeoffCommitted = createAction('[Library Takeoff] Committed');

export const contentSelected = createAction('[Library Takeoff] Content Selected', props<{ catalog: string, itemId: string }>());

export const contentDetailsLoaded = createAction('[Library Takeoff] Content Details Loaded', props<{ content: ContentItem }>());

export const libraryContentSelected = createAction('[Library Takeoff] Library Content Selected', props<{ catalog: string, itemId: string }>());
