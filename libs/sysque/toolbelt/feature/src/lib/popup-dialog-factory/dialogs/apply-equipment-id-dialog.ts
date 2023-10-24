/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyIdComponent } from "../../components/detailing/apply-id/apply-id.component";
import { ApplyIdInfo } from "../../models/apply-id-model";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class ApplyEquipmentIdDialog implements PopupDialog{
    
        create(sysquePopupConfig: SysquePopupConfig): any {
            sysquePopupConfig.component = ApplyIdComponent;
            sysquePopupConfig.data = new ApplyIdInfo();
            (sysquePopupConfig.data as ApplyIdInfo).textId = "Equipment / Device ID";
            (sysquePopupConfig.data as ApplyIdInfo).buttonName = "Apply";
            sysquePopupConfig.dragEnabled = true;
            sysquePopupConfig.visible = true;
            sysquePopupConfig.width = 320;
            sysquePopupConfig.height = 238;
            sysquePopupConfig.componentTitle = "Apply Equipment / Device ID";
            sysquePopupConfig.hideOnOutsideClick = false;
            sysquePopupConfig.showCloseButton = true;
        }
}