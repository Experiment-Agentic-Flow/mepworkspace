import { createAction, createActionGroup, props } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const PublicEvents = createActionGroup({
  source: '[Content List Management Public Events]',
  events: {
    'Content List Added Success': props<{ list: ContentList }>()
  },
});
