/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { SysqueSystemCategoryOptionsComponent } from "../../sysque-system-options/sysque-system-category-options.component";
import { SystemOptions } from "../../models/system-options";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";
import { GlobalConstants } from "../../constants/global-constants";

export class RenameSystemCategoryDialog implements PopupDialog {
    
    create(sysquePopupConfig: SysquePopupConfig, componentTitle?: string): any {
        sysquePopupConfig.component = SysqueSystemCategoryOptionsComponent;
        const systemOptions = new SystemOptions();
        systemOptions.buttonLabel = 'Apply';
        sysquePopupConfig.data = systemOptions;
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        if(componentTitle === GlobalConstants.CREATE_CATEGORY_NAME_DIALOG){
            sysquePopupConfig.width = 493;
            sysquePopupConfig.height = 223;
        }else{
            sysquePopupConfig.width = 493;
            sysquePopupConfig.height = 301;
        }
        sysquePopupConfig.componentTitle = componentTitle;
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
    }
}