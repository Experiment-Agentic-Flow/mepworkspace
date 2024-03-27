/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SysqueSystemCategoryOptionsComponent } from "../../sysque-system-options/sysque-system-category-options.component";
import { SystemOptions } from "../../models/system-options";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";
import { GlobalConstants } from "../../constants/global-constants";

export class CreateSystemCategoryDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig, componentTitle?: string): any {
        sysquePopupConfig.component = SysqueSystemCategoryOptionsComponent;
        const systemOptions = new SystemOptions();
        systemOptions.buttonLabel = 'Create';
        sysquePopupConfig.data = systemOptions;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 505;
        if(componentTitle === GlobalConstants.CREATE_CATEGORY_NAME_DIALOG){
            sysquePopupConfig.height = 223;
        }else{
            sysquePopupConfig.height = 277;
        }
        sysquePopupConfig.componentTitle = componentTitle;
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
    }
}