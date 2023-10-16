

import { ConvertOptionsComponent } from "../../components/workspace/convert-options/convert-options.component";
import { ConvertOptions } from "../../models/convert-options-info";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class PlaceCouplingDialog implements PopupDialog {

  create(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component =ConvertOptionsComponent ;
   const convertOptions = new ConvertOptions();
    
   convertOptions.systemName="MySystem";
    sysquePopupConfig.data = convertOptions;
    sysquePopupConfig.component.data = sysquePopupConfig.data
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 650;
    sysquePopupConfig.height = 570;
    sysquePopupConfig.componentTitle = "Place Couplings";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  }
}