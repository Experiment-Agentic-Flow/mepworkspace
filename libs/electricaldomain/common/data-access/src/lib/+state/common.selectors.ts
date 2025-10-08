
import { createSelector } from '@ngrx/store';
import { RouterReducerState, SerializedRouterStateSnapshot } from '@ngrx/router-store';

export const selectRouterState = (
    state: { router: RouterReducerState<SerializedRouterStateSnapshot> }
): RouterReducerState<SerializedRouterStateSnapshot> | undefined => state.router;

export const selectRouterStateUrl = createSelector(
    selectRouterState,
    (router: RouterReducerState<SerializedRouterStateSnapshot> | undefined) => router?.state?.url ?? ''
);
