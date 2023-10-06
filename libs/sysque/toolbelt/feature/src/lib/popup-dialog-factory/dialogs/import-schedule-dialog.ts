/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ImportScheduleComponent } from "../../components/tools/import-schedule/import-schedule.component";
import { ImportScheduleInfo } from "../../models/import-schedule-model";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class ImportScheduleDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = ImportScheduleComponent;
        sysquePopupConfig.data = new ImportScheduleInfo();
        (sysquePopupConfig.data as ImportScheduleInfo).scheduleName = "Schedule name";
        (sysquePopupConfig.data as ImportScheduleInfo).buttonName = "Import";
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 493;
        sysquePopupConfig.height = 298;
        sysquePopupConfig.componentTitle = "Import Schedule";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;

    }
}