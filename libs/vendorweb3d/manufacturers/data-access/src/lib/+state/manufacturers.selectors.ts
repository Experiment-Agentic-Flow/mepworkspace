import { createFeatureSelector } from '@ngrx/store';
import { MANUFACTURERS_FEATURE_KEY, ManufacturersState } from './manufacturers.reducer';

export const getManufacturersState = createFeatureSelector<ManufacturersState>(MANUFACTURERS_FEATURE_KEY);

export const manufacturersQuery = {};
