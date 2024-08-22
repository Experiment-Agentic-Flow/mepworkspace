import { Action, createReducer } from '@ngrx/store';

export const HOMEPAGE_FEATURE_KEY = 'homepage';

export interface HomePageState {
}

export interface HomePagePartialState {
    readonly [HOMEPAGE_FEATURE_KEY]: HomePageState;
}

export const initialState: HomePageState = {};

const homePageReducer = createReducer(
    initialState,
);

export const reducer = (state: HomePageState | undefined, action: Action) => {
    const HomePageState = {};
    return homePageReducer(HomePageState, action);
};