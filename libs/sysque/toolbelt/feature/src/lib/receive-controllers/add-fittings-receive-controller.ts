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
}