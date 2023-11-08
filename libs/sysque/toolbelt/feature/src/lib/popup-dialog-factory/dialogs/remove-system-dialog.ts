/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { RemoveSystemComponent } from "../../remove-system/remove-system.component";
import { RemoveSystem } from "../../models/remove-system";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class RemoveSystemDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig): any {
        sysquePopupConfig.component = RemoveSystemComponent;
        const removeSystem = new RemoveSystem()
        removeSystem.msgSystemName = 'XYZ';
        sysquePopupConfig.data = removeSystem;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 493;
        sysquePopupConfig.height = 237;
        sysquePopupConfig.componentTitle = "Remove System";
        sysquePopupConfig.hideOnOutsideClick = true;
        sysquePopupConfig.showCloseButton = false;
    }
}
