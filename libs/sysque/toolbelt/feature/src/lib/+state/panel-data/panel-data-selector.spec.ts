import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as ApplyPanelDataReducer from './panel-data-reducer';

import {
  selectApplyPanelDataState,
  selectCircuitList,
  selectPanelList,
  selectProjectList,
  selectValidElementSelection,
} from './panel-data-selector';

describe('panel-data Selectors', () => {
  let store: MockStore<ApplyPanelDataReducer.ApplyPanelDataState>;
  let state: ApplyPanelDataReducer.ApplyPanelDataState;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        provideMockStore({
          initialState: {
            projectList: [{ project: 'project1', id: 1 }],
            panelList: [
              { project: 'project1', panel: 'panel1', id: 1 },
              { project: 'project1', panel: 'panel2', id: 2 },
            ],
            circuitList: [
              { project: 'project1', panel: 'panel1', circuitName: 'circuit1', isChecked: false, id: 1 },
              { project: 'project1', panel: 'panel1', circuitName: 'circuit2', isChecked: false, id: 2 },
            ],
            validSelection: true,
          },
        }),
      ],
    });

    store = TestBed.inject(MockStore);
    store.select((state: any) => state).subscribe((s) => (state = s));
  });

  it('should select the apply panel data state', () => {
    const result = selectApplyPanelDataState.projector(state);
    expect(result).toEqual(state);
  });

  it('should select the apply panel data project state', () => {
    const result = selectProjectList.projector(state);
    expect(result.length).toEqual(1);
  });

  it('should select the apply panel data panel state', () => {
    const result = selectPanelList().projector(state);
    expect(result.length).toEqual(2);
  });

  it('should select the apply panel data circuit state', () => {
    const result = selectCircuitList('project1', 'panel1').projector(state);
    expect(result.length).toEqual(2);
  });

  it('should select the validSelection state', () => {
    const result = selectValidElementSelection.projector(state);
    expect(result).toEqual(true);
  });
});
