import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ApplyPanelDataReducer from './panel-data-reducer';


import { selectApplyPaneldataState, selectCircuitList, selectPanelList, selectProjectList } from './panel-data-selector';

describe('panle-data Selectors', () => {
  let store: MockStore<ApplyPanelDataReducer.ApplyPanelDataState>;
  let state: ApplyPanelDataReducer.ApplyPanelDataState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({
          initialState: {
            projectList: [],
            panelList: [],
            circuitList: [],
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    store.select((state: any) => state).subscribe((s) => (state = s));
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectApplyPaneldataState.projector(state);
    expect(result).toEqual(state);
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectProjectList.projector(state);
    expect(result.length).toEqual(0);
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectPanelList("").projector(state);
    expect(result.length).toEqual(0);
  });

  it('should select the electrical toolbelt state', () => {
    const result = selectCircuitList("","").projector(state);
    expect(result.length).toEqual(0);
  });
})