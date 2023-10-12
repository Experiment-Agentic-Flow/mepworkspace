/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";
import { AboutDialogCreator, ImportScheduleDialogCreator, PanelDataDialogCreator, PopupDialogCreator } from "./popup-dialog.creator";
import { PopupDialog } from "./popup-dialog.interface";
import { GlobalConstants } from "../constants/global-constants";

export function createDialog(sysquePopupConfig: SysquePopupConfig, dialogName: string): PopupDialog {
    switch (dialogName) {
        
        case GlobalConstants.ABOUT_ELECTRICAL_NAME_DIALOG: return create(new AboutDialogCreator(), sysquePopupConfig);
        case GlobalConstants.IMPORT_SCHEDULE_NAME_DIALOG: return create(new ImportScheduleDialogCreator(), sysquePopupConfig);
        case GlobalConstants.APPLY_PANEL_DATA_NAME_DIALOG: return create(new PanelDataDialogCreator(), sysquePopupConfig);
        default: return null;
    }
}
function create(creator: PopupDialogCreator, sysquePopupConfig: SysquePopupConfig) {
    return creator.createDialog(sysquePopupConfig);
}