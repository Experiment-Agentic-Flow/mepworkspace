/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyPanelDataComponent } from "../../components/detailing/apply-panel-data/apply-panel-data.component";
import { ProjectList } from "../../models/paneldata-info";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class PanelDialog implements PopupDialog {

  create(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = ApplyPanelDataComponent;
    sysquePopupConfig.data = new ProjectList();
    (sysquePopupConfig.data as ProjectList[]) = [{ project_Name: "project1", id: 1 }, { project_Name: "project2", id: 2 }, { project_Name: "project3", id: 3 }];
    sysquePopupConfig.component.data = sysquePopupConfig.data
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 613;
    sysquePopupConfig.height = 450;
    sysquePopupConfig.componentTitle = "Apply Panel / Circuit ID";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  }

}