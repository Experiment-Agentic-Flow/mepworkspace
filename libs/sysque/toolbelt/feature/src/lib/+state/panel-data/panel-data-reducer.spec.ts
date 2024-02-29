import { ApplyPanelDataReducer, ApplyPanelDataState, InitialPanelDataState } from './panel-data-reducer';
import {
  ApplyPanelDataSuccess,
  ChangeApplyPanelDialogSize,
  InitializeCircuitDataSuccess,
  InitializePanelDataSuccess,
  InitializeProjectDataSuccess,
  ValidatePanelCircuitDataSuccess,
} from './panel-data-actions';
import { CircuitList, PanelList, ProjectList } from '../../models/paneldata-info';
import { PanelCircuitDataReturnCodes } from '../../models/panelcircuitdata-return-codes';

describe('ApplyPanelDataState', () => {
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
        project_Name: '',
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
       
        id: -1,
        panelName: '',
      },
    ];
    const action = InitializePanelDataSuccess({ panelList: initialpanel });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.panelList).toEqual(initialpanel);
  });

  it('should handle InitializeCircuitDataSuccess', () => {
    const initialcircuit: CircuitList[] = [
      {
        
        circuitName: '',
        isSelected: false,
        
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
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
    };
    expect(state.projectList).toBeDefined();
  });

  it('should have a panelList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
    };
    expect(state.panelList).toBeDefined();
  });

  it('should have a circuitList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
    };
    expect(state.circuitList).toBeDefined();
  });

  it('should have a circuitList property', () => {
    const state: ApplyPanelDataState = {
      projectList: [],
      panelList: [],
      circuitList: [],
      validSelection: PanelCircuitDataReturnCodes.ValidSelection,
      height: 0,
    };
    expect(state.validSelection).toBeDefined();
  });

  it('should handle ValidatePanelCircuitDataSuccess', () => {
    const response: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.ValidSelection;
    const action = ValidatePanelCircuitDataSuccess({ response });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.validSelection).toEqual(response);
  });

  it('should handle ChangeApplyPanelDialogSize', () => {
    const height = 100;
    const action = ChangeApplyPanelDialogSize({ height });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.height).toEqual(height);
  });

  it('should handle ApplyPanelDataSuccess', () => {
    const response: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.ValidSelection;
    const action = ApplyPanelDataSuccess({ response });
    const result = ApplyPanelDataReducer(state, action);
    expect(result.validSelection).toEqual(response);
  });
});

  