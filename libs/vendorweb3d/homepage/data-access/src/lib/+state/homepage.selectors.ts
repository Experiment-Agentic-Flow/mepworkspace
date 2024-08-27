import { createFeatureSelector } from '@ngrx/store';
import { HOMEPAGE_FEATURE_KEY, HomePageState } from './homepage.reducer';

// Lookup the 'HomePage' feature state managed by NgRx
export const getHomePageState = createFeatureSelector<HomePageState>(HOMEPAGE_FEATURE_KEY);

export const homePageQuery = {};
