import { tagsReducer, initialState, TagsState } from './tags.reducer';
import * as TagsActions from './tags.actions';

describe('tagsReducer', () => {
  it('should set loading on getTags', () => {
    const state = tagsReducer(initialState, TagsActions.getTags({}));

    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should store tags on success', () => {
    const tags = ['bolt', 'pipe'];
    const state = tagsReducer(initialState, TagsActions.getTagsSuccess({ tags }));

    expect(state.tags).toEqual(tags);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should store error on failure', () => {
    const error = new Error('failed');
    const state = tagsReducer(initialState, TagsActions.getTagsFailure({ error }));

    expect(state.error).toBe(error);
    expect(state.loading).toBe(false);
  });

  it('should return previous state for unknown action', () => {
    const previousState: TagsState = {
      tags: ['existing'],
      loading: false,
      error: null,
    };

    const state = tagsReducer(previousState, { type: 'UNKNOWN' } as never);

    expect(state).toBe(previousState);
  });
});
