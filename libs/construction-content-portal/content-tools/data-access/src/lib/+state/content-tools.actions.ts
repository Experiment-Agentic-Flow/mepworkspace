import { createAction, props } from "@ngrx/store";

export const loaded = createAction('[ContentTools Page] Loaded', props<{ flag: boolean }>());
