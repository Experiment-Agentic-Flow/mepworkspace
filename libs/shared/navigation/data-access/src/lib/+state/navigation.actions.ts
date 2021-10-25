import { createAction, props } from '@ngrx/store';
import { NavigationEntity } from './navigation.models';

export const loadNavigation = createAction('[Navigation] Load Navigation');

export const loadNavigationSuccess = createAction(
  '[Navigation] Load Navigation Success',
  props<{ navigation: NavigationEntity[] }>()
);

export const loadNavigationFailure = createAction('[Navigation] Load Navigation Failure', props<{ error: any }>());
