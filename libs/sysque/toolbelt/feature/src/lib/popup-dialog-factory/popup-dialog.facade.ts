/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";
import { AboutDialogCreator, ImportScheduleDialogCreator, PopupDialogCreator } from "./popup-dialog.creator";
import { PopupDialog } from "./popup-dialog.interface";
import { GlabalConstants } from "../constants/global-constants";

export function createDialog(sysquePopupConfig: SysquePopupConfig, dialogTitle: string): PopupDialog {

    switch (dialogTitle) {
        case GlabalConstants.ABOUT_ELECTRICAL_NAME_DIALOG: return create(new AboutDialogCreator(), sysquePopupConfig);
        case GlabalConstants.IMPORT_SCHEDULE_NAME_DIALOG: return create(new ImportScheduleDialogCreator(), sysquePopupConfig);
        default: return null;
    }
}

function create(creator: PopupDialogCreator, sysquePopupConfig: SysquePopupConfig) {
    return creator.createDialog(sysquePopupConfig);
}