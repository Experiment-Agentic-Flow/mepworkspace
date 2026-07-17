import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TagsState, TAGS_FEATURE_KEY } from './tags.reducer';

const getTagsState = createFeatureSelector<TagsState>(TAGS_FEATURE_KEY);
const getTags = createSelector(getTagsState, (state) => state.tags);
const getLoading = createSelector(getTagsState, (state) => state.loading);
const getError = createSelector(getTagsState, (state) => state.error);
export const tagsQuery = {
  getTags,
  getLoading,
  getError,
};
