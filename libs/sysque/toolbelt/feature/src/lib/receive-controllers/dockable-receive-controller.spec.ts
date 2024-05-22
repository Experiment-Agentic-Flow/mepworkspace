/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DockableReceiveController } from './dockable-receive-controller';
import { LocalStorageService } from '../../../../utils/src/lib/local-storage/local-storage.service';
import { GlobalConstants } from '../constants/global-constants';
import { PanelCircuitDataReturnCodes } from '../models/panel-circuit-data-return-codes';
import { FamilyInformationItem } from '../models/family-information-model';

describe('DockableReceiveController', () => {
  let controller: DockableReceiveController;
  let localStorageService: LocalStorageService = <LocalStorageService>(<unknown>{
    updateDispatchLocalStorage: jest.fn(),
  });

  beforeEach(() => {
    controller = new DockableReceiveController(localStorageService);
  });

  describe('UpdateSelectionChangesStatus', () => {
    it('should update the element selection status in local storage', () => {
      const response = true;
      const updateDispatchLocalStorageSpy = jest.spyOn(localStorageService, 'updateDispatchLocalStorage');

      controller.UpdateSelectionChangesStatus(response);

      expect(updateDispatchLocalStorageSpy).toHaveBeenCalledWith(
        GlobalConstants.ELEMENT_SELECTION_STATUS,
        JSON.stringify(response)
      );
    });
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

});
