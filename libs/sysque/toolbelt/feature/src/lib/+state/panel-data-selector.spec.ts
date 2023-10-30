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
            projectList: [{ project: "project1", id: 1 }],
            panelList: [ { project: "project1", panel: "panel1", id: 1 },
            { project: "project1", panel: "panel2", id: 2 }],
            circuitList: [{ project: "project1", panel: "panel1", circuitName: "circuit1", ischecked: false, id: 1 },
            { project: "project1", panel: "panel1", circuitName: "circuit2", ischecked: false, id: 2 }],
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
    expect(result.length).toEqual(1);
  });

  it('should select the electrical1 toolbelt state', () => {
    const result = selectPanelList("project1").projector(state);
    expect(result.length).toEqual(2);
  });

  it('should select the electrical2 toolbelt state', () => {
    const result = selectCircuitList("project1","panel1").projector(state);
    expect(result.length).toEqual(2);
  });
})