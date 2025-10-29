import { initialState, homePageReducer } from './home-page.reducer';
import * as UploadsActions from './home-page.actions';

const emptyPaginatedState = {};

describe('Home Page Reducer', () => {
  it('should return the initial state', () => {
    const result = homePageReducer(undefined, { type: '@@INIT' } as any);
    expect(result).toEqual(initialState);
  });

  it('should update state on updateHomePageState', () => {
    const restoredState = { ...initialState, isFileUploading: true };
    const action = UploadsActions.updateHomePageState({ restoredState });
    const result = homePageReducer(initialState, action);
  });
});
