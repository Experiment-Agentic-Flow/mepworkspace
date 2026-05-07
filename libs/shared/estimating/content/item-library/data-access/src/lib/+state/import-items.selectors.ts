import { createFeatureSelector, createSelector } from '@ngrx/store';
import { IMPORT_ITEMS_FEATURE_KEY, ImportItemsState } from './import-items.reducer';

export const getImportItemsState = createFeatureSelector<ImportItemsState>(IMPORT_ITEMS_FEATURE_KEY);

export const getSelectedFile = createSelector(getImportItemsState, (state: ImportItemsState) => state.selectedFile);

export const getColumnMappings = createSelector(getImportItemsState, (state: ImportItemsState) => state.columnMappings);

export const getImportStatus = createSelector(getSelectedFile, (selectedFile) => selectedFile?.importStatus);
