/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AnnottationSettingsComponent } from "../../components/workspace/annotation-settings/annotation-settings.component";
import { AnnotationSettingsInfo } from "../../models/annotation-settings";
import { PopupDialog } from "../popup-dialog.interface";

export class AnnotationSettingsDialog implements PopupDialog {

    create(sysquePopupConfig: any): any {
        sysquePopupConfig.component = AnnottationSettingsComponent;
        sysquePopupConfig.data = new AnnotationSettingsInfo();
        (sysquePopupConfig.data as AnnotationSettingsInfo).discardButtonName = "Discard";
        (sysquePopupConfig.data as AnnotationSettingsInfo).applyButtonName = "Apply";
        (sysquePopupConfig.data as AnnotationSettingsInfo).applyToSelectionButtonName = "Apply to Selection";
        sysquePopupConfig.dragEnabled = true;
        sysquePopupConfig.visible = true;
        sysquePopupConfig.width = 1500;
        sysquePopupConfig.height = 973;
        sysquePopupConfig.componentTitle = "Annotation Settings";
        sysquePopupConfig.hideOnOutsideClick = false;
        sysquePopupConfig.showCloseButton = true;
    }
}