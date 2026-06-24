import { createAction, props } from '@ngrx/store';

export const openAiPanel = createAction('[FabUI AI] Open Panel');
export const closeAiPanel = createAction('[FabUI AI] Close Panel');
export const setThreadId = createAction(
  '[FabUI AI] Set Thread Id',
  props<{ threadId: string | null }>()
);
