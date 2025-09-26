import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { SysQueStateService } from '../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { GlobalConstants } from '../constants/global-constants';
import { SysqueElectricalState } from '../models/sysque-electrical-state';
import { AddFittingsReceiveController } from "./add-fittings-receive-controller";

describe('AddFittingsReceiveController', () => {
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });
  let stateService: SysQueStateService = <SysQueStateService>(<unknown>{
    getElectricalState: jest.fn(),
  });
  let controller: AddFittingsReceiveController;

  beforeEach(() => {
    controller = new AddFittingsReceiveController(localStorageService, stateService);
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when CableTrayFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.CableTrayFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when ConduitFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.ConduitFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when JunctionBoxFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.JunctionBoxFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when FieldFabFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.FieldFabFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when HandAndMachineBendFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.HandAndMachineBendFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when KickHandAndMachineBendFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.KickHandAndMachineBendFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when UserCustomContentFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.UserCustomContentFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

  it('should call updateDispatchLocalStorage of LocalStorageService when HangerSpecificationFamilyInformationResult is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.HandAndMachineBendFamilyInformationResult({} as any);

    expect(spy).toHaveBeenCalled();
  });

    it('should call updateDispatchLocalStorage of LocalStorageService when RefreshAddFittingDialogData is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.RefreshAddFittingDialogData();

    expect(spy).toHaveBeenCalled();
   });

  it('should call updateDispatchLocalStorage of LocalStorageService when CloseAction is called', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const electricalState = new SysqueElectricalState();

    jest.spyOn(stateService, 'getElectricalState').mockReturnValue(electricalState);

    controller.CloseAction();

    expect(spy).toHaveBeenCalledWith(
      GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY,
      electricalState
    );
  });
});
