import { PickListState } from './picklist.reducer';
import { picklistQuery } from './picklist.selectors';

describe('picklistQuery', () => {
  const state: PickListState = {
    picklist: [{ name: 'Status', items: [] }],
    loading: true,
    error: { status: 500 },
  };

  it('should select picklist', () => {
    const result = picklistQuery.getPickList.projector(state);
    expect(result).toEqual(state.picklist);
  });

  it('should select loading', () => {
    const result = picklistQuery.getLoading.projector(state);
    expect(result).toBe(true);
  });

  it('should select error', () => {
    const result = picklistQuery.getError.projector(state);
    expect(result).toEqual(state.error);
  });
});
