import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as importScheduleReducer from './import-schedule-reducer';
import {
    selectImportScheduleState,
    selectFileName,
} from './import-schedule-selector';

describe('ImportSchedule Selectors', () => {
  let store: MockStore<importScheduleReducer.ImportScheduleState>;
  let state: importScheduleReducer.ImportScheduleState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideMockStore({
          initialState: {
            fileName: 'fileName.xlsx',
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    state = {
        fileName: 'fileName.xlsx'
    };
    store.setState(state);
  });

  it('should select the fileName state', () => {
    const result = selectFileName.projector(state);
    expect(result).toEqual('fileName.xlsx');
  });
});