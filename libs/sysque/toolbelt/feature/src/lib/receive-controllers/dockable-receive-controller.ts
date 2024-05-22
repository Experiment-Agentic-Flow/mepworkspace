/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { GlobalConstants } from "../constants/global-constants";
import { PanelCircuitDataReturnCodes } from "../models/panel-circuit-data-return-codes";
import { FamilyInformationItem } from "../models/family-information-model";

export class DockableReceiveController {
    constructor(private localStorageService: LocalStorageService) {}

    public UpdateSelectionChangesStatus(response: boolean): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.ELEMENT_SELECTION_STATUS, JSON.stringify(response));
    }

    public ApplyPanelDataStatus(response: PanelCircuitDataReturnCodes , fittingCount: number): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_FITTING_COUNT, fittingCount);   
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.DOCKABLE_PANEL_DATA_RESPONSE, response);  
     
    }

    public CableTrayFamilyInformationResult(response: FamilyInformationItem): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
    }

    public ConduitFamilyInformationResult(response: FamilyInformationItem): void {
        this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
    }

    public JunctionBoxFamilyInformationResult(response: FamilyInformationItem): void {
      this.localStorageService.updateDispatchLocalStorage(GlobalConstants.FAMILY_INFORMATION_RESPONSE, response);
    }
}
