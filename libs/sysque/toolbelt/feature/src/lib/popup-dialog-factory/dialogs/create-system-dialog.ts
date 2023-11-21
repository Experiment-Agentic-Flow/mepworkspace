/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SysqueSystemOptionsComponent } from "../../sysque-system-options/sysque-system-options.component";
import { SystemOptions } from "../../models/system-options";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class CreateSystemDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = SysqueSystemOptionsComponent;
        const systemOptions = new SystemOptions();
        systemOptions.buttonLabel = 'Create';
        sysquePopupConfig.data = systemOptions;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 493;
        sysquePopupConfig.height = 295;
        sysquePopupConfig.componentTitle = "Create System";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
    }
}