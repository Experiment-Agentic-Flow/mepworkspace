/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { RemoveSystemCategoryComponent } from "../../remove-system/remove-system-category.component";
import { RemoveSystem } from "../../models/remove-system";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class RemoveSystemCategoryDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig, componentTitle?: string): any {
        sysquePopupConfig.component = RemoveSystemCategoryComponent;
        const removeSystem = new RemoveSystem()
        removeSystem.msgSystemName = 'XYZ';
        sysquePopupConfig.data = removeSystem;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 505;
        sysquePopupConfig.height = 220;
        sysquePopupConfig.componentTitle = componentTitle;
        sysquePopupConfig.hideOnOutsideClick = true;
        sysquePopupConfig.showCloseButton = false;
    }
}
