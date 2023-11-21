import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as applyIdReducer from './apply-id-reducer';
import {
  selectApplyIdState,
  selectValidSelection,
  selectApplyClickResponse,
} from './apply-id-selector';

describe('ApplyId Selectors', () => {
  let store: MockStore<applyIdReducer.ApplyIdState>;
  let state: applyIdReducer.ApplyIdState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            validSelection: true,
            applyClickResponse: 'Success',
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    state = {
      validSelection: true,
      applyClickResponse: 'Success',
    };
    store.setState(state);
  });

  it('should select the validSelection state', () => {
    const result = selectValidSelection.projector(state);
    expect(result).toEqual(true);
  });

  it('should select the applyClickResponse state', () => {
    const result = selectApplyClickResponse.projector(state);
    expect(result).toEqual('Success');
  });
});