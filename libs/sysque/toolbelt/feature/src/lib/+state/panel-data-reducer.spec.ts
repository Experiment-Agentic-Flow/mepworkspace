import { MockStore } from '@ngrx/store/testing';
import { ApplyPanelDataReducer, ApplyPanelDataState, InitialPanelDataState } from './panel-data-reducer';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InitializeCircuitDataSuccess, InitializePanelDataSuccess, InitializeProjectDataSuccess } from './panel-data-actions';
import { CircuitList, PanelList, ProjectList } from '../models/paneldata-info';

describe('ApplyPanelDataState', () => {
  let store: MockStore<ApplyPanelDataState>;
  let state: ApplyPanelDataState;

  beforeEach(() => {
    state = InitialPanelDataState;
  });

  it('should return the previous state', () => {
    const result = ApplyPanelDataReducer(state, { type: 'NO ACTION' });

    expect(result).toBe(state);
  });

  it('should handle InitializeProjectDataSuccess', () => {
    const initialproject: ProjectList[] = [
      {
        project: '',
        id: -1,
      },
    ];
    const action = InitializeProjectDataSuccess({ projectList: initialproject });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.projectList).toEqual(initialproject);
  });

  it('should handle InitializePanelDataSuccess', () => {
    const initialpanel: PanelList[] = [
      {
        project: '',
        id: -1,
        panel: '',
      },
    ];
    const action = InitializePanelDataSuccess({ panelList: initialpanel });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.panelList).toEqual(initialpanel);
  });

  it('should handle InitializeCircuitDataSuccess', () => {
    const initialcircuit: CircuitList[] = [
      {
        project: '',
        panel: '',
        circuitName: '',
        ischecked: false,
        id: -1,
      
      },
    ];
    const action = InitializeCircuitDataSuccess({ circuitList: initialcircuit });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.circuitList).toEqual(initialcircuit);
  });


  it('should have a projectList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
    };
    expect(state.projectList).toBeDefined();
  });

  it('should have a panelList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
    };
    expect(state.panelList).toBeDefined();
  });

  it('should have a circuitList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
    };
    expect(state.circuitList).toBeDefined();
  });
});
