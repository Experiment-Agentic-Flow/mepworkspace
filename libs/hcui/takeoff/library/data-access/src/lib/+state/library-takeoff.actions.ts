import { createAction, props} from "@ngrx/store";

export const availableSizesLoaded = createAction('[Library Takeoff] Available Sizes Loaded', props<{ sizes: any[] }>());