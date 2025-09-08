
import { createSelector } from '@ngrx/store';
import { RouterReducerState } from '@ngrx/router-store';

export const selectRouterState = (state: { router: RouterReducerState<any> }): RouterReducerState<any> | undefined => state.router;

export const selectRouterStateUrl = createSelector(
    selectRouterState,
    (router: any) => router?.state?.url ?? ''
);
