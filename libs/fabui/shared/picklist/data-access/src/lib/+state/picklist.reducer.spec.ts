import { picklistReducer, initialState } from './picklist.reducer';
import * as PickListActions from './picklist.actions';

describe('picklistReducer', () => {
  it('should set loading on getPickList', () => {
    const action = PickListActions.getPickList({ list: ['Status'] });
    const result = picklistReducer(initialState, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set picklist on success', () => {
    const picklist = [{ name: 'Status', items: [] }];
    const action = PickListActions.getPickListSuccess({ picklist, response: { picklists: picklist } });
    const result = picklistReducer(initialState, action);

    expect(result.picklist).toEqual(picklist);
    expect(result.loading).toBe(false);
  });

  it('should set error on failure', () => {
    const error = { status: 500 };
    const action = PickListActions.getPickListFailure({ error });
    const result = picklistReducer(initialState, action);

    expect(result.error).toEqual(error);
    expect(result.loading).toBe(false);
  });
});
