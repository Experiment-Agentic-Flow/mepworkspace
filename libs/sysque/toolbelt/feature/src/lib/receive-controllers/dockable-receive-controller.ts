/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { GlobalConstants } from "../constants/global-constants";
import { PanelCircuitDataReturnCodes } from "../models/panelcircuitdata-return-codes";

export class DockableReceiveController {
    constructor(private localStorageService: LocalStorageService) {}

    public UpdateSelectionChangesStatus(response: boolean): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS, JSON.stringify(response));
    }

    public ApplyPanelDataStatus(response: PanelCircuitDataReturnCodes): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);   
    }
}
