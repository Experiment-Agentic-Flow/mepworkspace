/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "libs/sysque/toolbelt/utils/src/lib/local-storage/local-storage.service";
import { AddToSystemReturnCodes } from "../models/add-to-system-return-codes";
import { AddToSystemReceiveController } from "./add-to-system-receive-controller";

describe('AddToSystemReceiveController', () => {
    let controller: AddToSystemReceiveController;
    let mockLocalStorageService: LocalStorageService = <LocalStorageService><unknown>{
      updateDispatchLocalStorage: jest.fn(),
    };
  
    beforeEach(() => {
      controller = new AddToSystemReceiveController(mockLocalStorageService);
    });
  
    it('should call updateLocalStorage with the correct arguments for ApplyConduitIdReturnCodes', () => {
      jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
      controller.AddToSystemResult(AddToSystemReturnCodes.Success);
      expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith('addToSystemResponse', JSON.stringify(AddToSystemReturnCodes.Success));
    });
  
    it('should call updateLocalStorage with the correct arguments for ApplyEquipmentDeviceIdReturnCodes', () => {
      jest.spyOn(mockLocalStorageService, 'updateDispatchLocalStorage');
      controller.AddToSystemResult(AddToSystemReturnCodes.Success);
      expect(mockLocalStorageService.updateDispatchLocalStorage).toHaveBeenCalledWith('addToSystemResponse', JSON.stringify(AddToSystemReturnCodes.Success));
    });
  });