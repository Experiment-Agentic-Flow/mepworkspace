import { tagsQuery } from './tags.selectors';
import { TAGS_FEATURE_KEY, TagsState } from './tags.reducer';

describe('tagsQuery selectors', () => {
  const createState = (state: TagsState) => ({
    [TAGS_FEATURE_KEY]: state,
  });

  it('should select tags', () => {
    const state = createState({ tags: ['bolt'], loading: false, error: null });
    const result = tagsQuery.getTags(state);

    expect(result).toEqual(['bolt']);
  });

  it('should select loading', () => {
    const state = createState({ tags: [], loading: true, error: null });
    const result = tagsQuery.getLoading(state);

    expect(result).toBe(true);
  });

  it('should select error', () => {
    const error = { message: 'oops' };
    const state = createState({ tags: [], loading: false, error });
    const result = tagsQuery.getError(state);

    expect(result).toBe(error);
  });
});
