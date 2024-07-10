/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DockableReceiveController } from './dockable-receive-controller';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { PanelCircuitDataReturnCodes } from '../models/panel-circuit-data-return-codes';
import { FamilyInformationItem } from '../models/family-information-model';
import { RotateElementReturnCodes } from '../../../../../shared/ui/src/lib/enums/rotate-element-return-codes';
import { ShiftSegmentReturnCodes } from '../../../../../shared/ui/src/lib/enums/shift-segment-return-codes';
import { WorksharingService } from '../../../../utils/src/lib/sysque-worksharing/sysque-worksharing.service';

describe('DockableReceiveController', () => {
  let controller: DockableReceiveController;
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  let worksharingService: WorksharingService = <WorksharingService>(<unknown>{
    setWorksharingInProgress: jest.fn(),
    setWorksharingSyncNecessary: jest.fn(),
    setDefaultTypeNotFoundForDuplicate: jest.fn(),
  });

  beforeEach(() => {
    controller = new DockableReceiveController(localStorageService, worksharingService);
  });

  it('should update the element selection status in local storage', () => {
    const response = true;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.UpdateSelectionChangesStatus(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.ELEMENT_SELECTION_STATUS, response);
  });

  it('should update the dockable panel data response and fitting count in local storage', () => {
    const response: PanelCircuitDataReturnCodes = PanelCircuitDataReturnCodes.Success;
    const fittingCount = 10;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.ApplyPanelDataStatus(response, fittingCount);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(
      GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT,
      fittingCount
    );
    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.CableTrayFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.ConduitFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.JunctionBoxFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.FieldFabFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.HandAndMachineBendFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update the family information response in local storage', () => {
    const response = {} as FamilyInformationItem;
    const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

    controller.KickHandAndMachineBendFamilyInformationResult(response);

    expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
  });

  it('should update local storage with SHOW_NON_STANDARD_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    controller.ShowNonStandardResult(true);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SHOW_NON_STANDARD_RESPONSE, true);
  });

  it('should update local storage with ROTATE_ELEMENT_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const response = RotateElementReturnCodes.Success;
    controller.RotateElementResult(response);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.ROTATE_ELEMENT_RESPONSE, response);
  });

  it('should update local storage with SHIFT_SEGMENT_RESPONSE', () => {
    const spy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');
    const response = ShiftSegmentReturnCodes.Success;
    controller.ShiftSegmentResult(response);
    expect(spy).toHaveBeenCalledWith(GlobalConstants.SHIFT_SEGMENT_RESPONSE, response);
  });

  it('should call setWorksharingInProgress with true when WorksharingProgressStartMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingInProgress');
    controller.WorksharingProgressStartMessage();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setWorksharingInProgress with false when WorksharingProgressEndMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingInProgress');
    controller.WorksharingProgressEndMessage();
    expect(spy).toHaveBeenCalledWith(false);
  });

  it('should call setWorksharingSyncNecessary when WorksharingSyncMessage is called', () => {
    const spy = jest.spyOn(worksharingService, 'setWorksharingSyncNecessary');
    controller.WorksharingSyncMessage();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should call setDefaultTypeNotFoundForDuplicate when DuplicationDefaultTypeNotFound is called', () => {
    const spy = jest.spyOn(worksharingService, 'setDefaultTypeNotFoundForDuplicate');
    controller.DuplicationDefaultTypeNotFound();
    expect(spy).toHaveBeenCalledWith(true);
  });
});
