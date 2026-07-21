import { createAction, props } from '@ngrx/store';
import { HomePageState } from './home-page.reducer';

export const homePageEffectsInit = createAction('[HomePage] Init');
export const updateHomePageState = createAction('[HomePage] Update State', props<{ restoredState: HomePageState }>());
export const resetState = createAction('[HomePage] Reset State');
