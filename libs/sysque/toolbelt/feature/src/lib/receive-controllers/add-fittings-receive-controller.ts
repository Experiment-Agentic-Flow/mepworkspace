/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { GlobalConstants } from "../constants/global-constants";
import { FamilyInformationItem } from "../models/family-information-model";

export class AddFittingsReceiveController {
    constructor(private localStorageService: LocalStorageService) {}

    public CableTrayFamilyInformationResult(response: FamilyInformationItem): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
    }

    public ConduitFamilyInformationResult(response: FamilyInformationItem): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
    }

    public CloseAction(): void {
        // This method will be used to update the electrical state with the data from the manage mode/add fittings 
        // when the window will be closed by clicking on the 'X' button
    
        // This is just for testing purpose, will be deleted when the logic is implemented
        this.localStorageService.updateDispatchLocalStorage('close', JSON.stringify('The window is closed'));
      }
}