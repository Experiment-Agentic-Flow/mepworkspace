import { createReducer, on } from '@ngrx/store';
import { Tag } from '@hcworkspace/fabui/shared/tags/models';
import * as TagsActions from './tags.actions';

export const TAGS_FEATURE_KEY = 'fabTags';

export interface TagsState {
  tags: Tag[];
  loading: boolean;
  error: any;
}

export const initialState: TagsState = {
  tags: [],
  loading: false,
  error: null,
};

export const tagsReducer = createReducer(
  initialState,
  on(TagsActions.getTags, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TagsActions.getTagsSuccess, (state, { tags }) => ({
    ...state,
    tags,
    loading: false,
    error: null,
  })),
  on(TagsActions.getTagsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
