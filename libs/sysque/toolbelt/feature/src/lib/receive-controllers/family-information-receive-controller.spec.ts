/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FamilyInformationService } from "libs/sysque/toolbelt/utils/src/lib/sysque-backend/family-information.service";
import { AddFamilyInformationReturnCodes } from "../models/family-information-model";
import { FamilyInformationReceiveController } from "./family-information-receive-controller";

describe('FamilyInformationReceiveController', () => {
  let controller: FamilyInformationReceiveController;
  let mockFamilyInformationService: FamilyInformationService = <FamilyInformationService>{
    setJunctionBoxFamilyInformationSaveResponse: (response: AddFamilyInformationReturnCodes) => { }
  };

  beforeEach(() => {
    controller = new FamilyInformationReceiveController(mockFamilyInformationService);
  });

  it('should create', () => {
    expect(controller).toBeTruthy();
  });

  it('should call setJunctionBoxFamilyInformationSaveResponse', () => {
    const response = AddFamilyInformationReturnCodes.Success;
    const setJunctionBoxFamilyInformationSaveResponseSpy = jest.spyOn(mockFamilyInformationService, 'setJunctionBoxFamilyInformationSaveResponse');
    controller.JunctionBoxFamilyInformationSaveResult(response);
    expect(setJunctionBoxFamilyInformationSaveResponseSpy).toHaveBeenCalledWith(response);
  });
});