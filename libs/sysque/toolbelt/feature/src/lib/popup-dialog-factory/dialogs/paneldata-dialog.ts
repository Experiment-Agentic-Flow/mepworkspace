/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ApplyPanelDataComponent } from "../../components/workspace/apply-panel-data/apply-panel-data.component";
import { projectlist, panellist, circuitlist } from "../../models/paneldata-info";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class PanelDialog implements PopupDialog {

  create(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = ApplyPanelDataComponent;
    sysquePopupConfig.data = new projectlist();
    (sysquePopupConfig.data as projectlist[]) = [{ project: "project1", id: 1 }, { project: "project2", id: 2 }, { project: "project3", id: 3 }];
    sysquePopupConfig.component.data = sysquePopupConfig.data
    console.log("paneldata");
    console.log(sysquePopupConfig.data);
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 650;
    sysquePopupConfig.height = 500;
    sysquePopupConfig.componentTitle = "Apply Panel / Circuit ID";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  }

}