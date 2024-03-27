/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { GlobalConstants } from "../constants/global-constants";
import { PanelCircuitDataReturnCodes } from "../models/panel-circuit-data-return-codes";

export class DockableReceiveController {
    constructor(private localStorageService: LocalStorageService) {}

    UpdateSelectionChangesStatus(response: boolean): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS, JSON.stringify(response));
    }

    ApplyPanelDataStatus(response: PanelCircuitDataReturnCodes , fittingCount: number): void {
        debugger;
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT, fittingCount);   
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);  
     
    }
}
