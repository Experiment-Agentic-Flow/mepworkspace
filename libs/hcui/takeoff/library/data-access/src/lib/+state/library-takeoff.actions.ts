import { createAction, props} from "@ngrx/store";

export const availableSizesLoaded = createAction('[Library Takeoff] Available Sizes Loaded', props<{ sizes: string[] }>());

export const sizeSelected = createAction('[Library Takeoff] Size Selected', props<{ size: string }>());