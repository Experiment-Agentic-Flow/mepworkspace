import { SystemStateManager } from './system-state-manager.service';
import { SysqueElectricalState } from '../../../../toolbelt/feature/src/lib/models/sysque-electrical-state';
import { GlobalConstants } from '../../../feature/src/lib/constants/global-constants';
import { of } from 'rxjs';

describe('SystemStateManager', () => {
  let service: SystemStateManager;

  beforeEach(() => {
    service = new SystemStateManager();
    jest.spyOn(service, 'fromDockedModeToAddFittingMode');
    jest.spyOn(service, 'fromAddFittingModeToDockedMode');
    jest.spyOn(service, 'fromAddFittingModeToManageMode');
    jest.spyOn(service, 'fromManageModeToAddFittingMode');
 
    localStorage.clear();
  });

  it('should save dockedModeState to localStorage when fromDockedModeToAddFittingMode is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, JSON.stringify(state));
    service.fromDockedModeToAddFittingMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)??'')).toEqual(state);
  });

  it('should save addFittingModeState to localStorage when fromAddFittingModeToDockedMode is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(state));
    service.fromAddFittingModeToDockedMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.DOCKED_SYSTEM_STATE)??'')).toEqual(state);
  });

  it('should save addFittingModeState to localStorage when fromAddFittingModeToManageMode is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(state));
    service.fromAddFittingModeToManageMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)??'')).toEqual(state);
    expect(JSON.parse(localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)??'')).toEqual(state);
  });

  it('should save manageModeDestinationState to localStorage when fromManageModeToAddFittingMode is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(state));
    service.fromManageModeToAddFittingMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)??'')).toEqual(state);
  });

  it('should reset fitting mode state when resetFittingMode is called', () => {
    service.resetFittingMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE)??'')).toEqual(new SysqueElectricalState());
  });

  it('should reset manage mode state when resetManageMode is called', () => {
    service.resetManageMode();
    expect(JSON.parse(localStorage.getItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE)??'')).toEqual(new SysqueElectricalState());
    expect(JSON.parse(localStorage.getItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE)??'')).toEqual(new SysqueElectricalState());
  });

  it('should get docked mode state when getDockedModeState is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.DOCKED_SYSTEM_STATE, JSON.stringify(state));
    expect(service.getDockedModeState()).toEqual(state);
  });

  it('should get add fitting mode state when getAddFittingModeState is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.ADD_FITTING_SYSTEM_STATE, JSON.stringify(state));
    expect(service.getAddFittingModeState()).toEqual(state);
  });

  it('should call the correct method based on the workflowKey', () => {
    service.saveChanges(GlobalConstants.Docked2Fitting);
    expect(service.fromDockedModeToAddFittingMode).toHaveBeenCalled();

    service.saveChanges(GlobalConstants.Fitting2Docked);
    expect(service.fromAddFittingModeToDockedMode).toHaveBeenCalled();

    service.saveChanges(GlobalConstants.Fitting2Manage);
    expect(service.fromAddFittingModeToManageMode).toHaveBeenCalled();

    service.saveChanges(GlobalConstants.Manage2Fitting);
    expect(service.fromManageModeToAddFittingMode).toHaveBeenCalled();
  });

  it('should not call any method if the workflowKey is not recognized', () => {
    service.saveChanges('unrecognizedKey');
    expect(service.fromDockedModeToAddFittingMode).not.toHaveBeenCalled();
    expect(service.fromAddFittingModeToDockedMode).not.toHaveBeenCalled();
    expect(service.fromAddFittingModeToManageMode).not.toHaveBeenCalled();
    expect(service.fromManageModeToAddFittingMode).not.toHaveBeenCalled();
  });


  it('should get manage mode destination state when getManageModeDestinationState is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(state));
    expect(service.getManageModeDestinationState()).toEqual(state);
  });

  it('should get manage mode source state when getManageModeSourceState is called', () => {
    const state = new SysqueElectricalState();
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(state));
    expect(service.getManageModeSourceState()).toEqual(state);
  });

  it('should select fitting for source when selectFittingForSource is called', () => {
    const state = new SysqueElectricalState();
    state.fittingList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(state));
    service.selectFittingForSource().subscribe(value => {
      expect(value).toEqual(state.fittingList);
    }); 
  });

  it('should select fitting for destination when selectFittingForDestination is called', () => {
    const state = new SysqueElectricalState();
    state.fittingList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(state));

    service.selectFittingForDestination().subscribe(value => {
      expect(value).toEqual(state.fittingList);
    });  
  });

  it('should select systems for source when selectSystemsForSource is called', () => {
    const state = new SysqueElectricalState();
    state.systemList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(state));

    service.selectSystemsForSource().subscribe(value => {
      expect(value).toEqual(state.systemList);
    });
  });

  it('should select systems for destination when selectSystemsForDestination is called', () => {
    const state = new SysqueElectricalState();
    state.systemList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(state));
    service.selectSystemsForDestination().subscribe(value => {
      expect(value).toEqual(state.systemList);
    });
  });

  it('should select categories for destination when selectCategoriesForDestination is called', () => {
    const state = new SysqueElectricalState();
    state.categoryList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_DESTINATION_SYSTEM_STATE, JSON.stringify(state));

    service.selectCategoriesForDestination().subscribe(value => {
      expect(value).toEqual(state.categoryList);
    });
  });

  it('should select categories for source when selectCategoriesForSource is called', () => {
    const state = new SysqueElectricalState();
    state.categoryList = [];
    localStorage.setItem(GlobalConstants.MANAGE_MODE_SOURCE_SYSTEM_STATE, JSON.stringify(state));
    service.selectCategoriesForSource().subscribe(value => {
      expect(value).toEqual(state.categoryList);
    });
  });
});