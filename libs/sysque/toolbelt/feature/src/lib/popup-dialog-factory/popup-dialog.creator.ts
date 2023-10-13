/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";
import { AboutDialog } from "./dialogs/about-dialog";
import { ImportScheduleDialog } from "./dialogs/import-schedule-dialog";
import { PanelDialog } from "./dialogs/paneldata-dialog";
import { PopupDialog } from "./popup-dialog.interface";
import { CreateSystemDialog } from "./dialogs/create-system-dialog";
import { RenameSystemDialog } from "./dialogs/rename-system-dialog";
import { RemoveSystemDialog } from "./dialogs/remove-system-dialog";
import { ConfigurationLocationDialog } from "./dialogs/configuration-location-dialog";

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

//Create an instance for CreateSystemDialog
export class CreateSystemDialogCreator extends PopupDialogCreator {
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        return new CreateSystemDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}

//Create an instance for RenameSystemDialog
export class RenameSystemDialogCreator extends PopupDialogCreator {
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        return new RenameSystemDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}

//Create an instance for RemoveSystemDialog
export class RemoveSystemDialogCreator extends PopupDialogCreator {
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
        return new RemoveSystemDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}

//Create an instance for PanelDataDialog
export class PanelDataDialogCreator extends PopupDialogCreator {
    
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
       return new PanelDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}

//Create an instance for PanelDataDialog
export class ConfigurationLocationDialogCreator extends PopupDialogCreator {
    
    public createDialog(sysquePopupConfig: SysquePopupConfig): PopupDialog {
       return new ConfigurationLocationDialog().create(sysquePopupConfig as SysquePopupConfig);
    }
}