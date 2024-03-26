/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { RemoveSystemComponent } from "../../remove-system/remove-system.component";
import { RemoveSystem } from "../../models/remove-system";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class RemoveSystemCategoryDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig, componentTitle?: string): any {
        sysquePopupConfig.component = RemoveSystemComponent;
        const removeSystem = new RemoveSystem()
        removeSystem.msgSystemName = 'XYZ';
        sysquePopupConfig.data = removeSystem;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 493;
        sysquePopupConfig.height = 191;
        sysquePopupConfig.componentTitle = componentTitle;
        sysquePopupConfig.hideOnOutsideClick = true;
        sysquePopupConfig.showCloseButton = false;
    }
}
