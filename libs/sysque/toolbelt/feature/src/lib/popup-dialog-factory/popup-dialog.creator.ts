/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";
import { AboutDialog } from "./dialogs/about-dialog";
import { ImportScheduleDialog } from "./dialogs/import-schedule-dialog";
import { PanelDialog } from "./dialogs/paneldata-dialog";
import { PopupDialog } from "./popup-dialog.interface";

export abstract class PopupDialogCreator {
  
    public abstract createDialog(sysquePopupConfig: any): PopupDialog;
}

//Create an instance for AboutDialog
export class AboutDialogCreator extends PopupDialogCreator {
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        return new AboutDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}

//Create an instance for ImportScheduleDialog
export class ImportScheduleDialogCreator extends PopupDialogCreator {
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        return new ImportScheduleDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}
//Create an instance for PanelDataDialog
export class PanelDataDialogCreator extends PopupDialogCreator {
    
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        console.log("PanelDataDialogCreator");
        console.log(sysquePopupConfig as SysquePopupConfig);
        return new PanelDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}