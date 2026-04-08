import { createAction, props } from '@ngrx/store';
import { Tag, TagQueryParams } from '@hcworkspace/fabui/shared/tags/model';

export const getTags = createAction('[FabTags] Get Tags', props<TagQueryParams>());
export const getTagsSuccess = createAction(
  '[FabTags] Get Tags Success',
  props<{ tags: Tag[] }>()

);
export const getTagsFailure = createAction('[FabTags] Get Tags Failure', props<{ error: any }>());