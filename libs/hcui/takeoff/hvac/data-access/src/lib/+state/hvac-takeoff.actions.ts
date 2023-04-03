import { createAction, props } from "@ngrx/store";

export const contentSelected = createAction('[HVAC Takeoff] Content Selected', props<{ catalog: string, itemId: string }>());