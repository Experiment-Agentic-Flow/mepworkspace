import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const sizeSelected = createAction('[Library Takeoff] Size Selected', props<{ size: string }>());

export const takeoffCommitted = createAction(
  '[Library Takeoff] Committed',
  props<{ annotationGroups?: AnnotationGroup[] }>()
);

export const contentSelected = createAction(
  '[Library Takeoff] Content Selected',
  props<{ catalog: string; itemId: string }>()
);

export const contentDetailsLoaded = createAction(
  '[Library Takeoff] Content Details Loaded',
  props<{ content: ContentItem }>()
);

export const takeoffLibraryContent = createAction(
  '[Library Takeoff] Takeoff Library Content',
  props<{ catalog: string; itemId: string }>()
);

export const takeoffRecommendedLibraryContent = createAction(
  '[Library Takeoff] Takeoff Recommended Library Content',
  props<{ catalog: string; itemId: string; annotationGroup: AnnotationGroup }>()
);
