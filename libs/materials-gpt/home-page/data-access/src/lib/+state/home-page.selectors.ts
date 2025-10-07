import { createFeatureSelector } from '@ngrx/store';
import { HOME_PAGE_FEATURE_KEY, HomePageState } from './home-page.reducer';

// Lookup the 'HomePage' feature state managed by NgRx
export const getHomePageState = createFeatureSelector<HomePageState>(HOME_PAGE_FEATURE_KEY);
