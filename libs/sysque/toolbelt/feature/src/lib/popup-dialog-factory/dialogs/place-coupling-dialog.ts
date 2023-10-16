
import { PlaceCouplingComponent } from "../../components/workspace/place-coupling/place-coupling/place-coupling.component";
import { PlaceCoupling } from "../../models/place-coupling-info";
// import { projectlist, panellist, circuitlist } from "../../models/paneldata-info";
import { SysquePopupConfig } from "../../models/sysque-popup-config";
import { PopupDialog } from "../popup-dialog.interface";

export class PlaceCouplingDialog implements PopupDialog {

  create(sysquePopupConfig: SysquePopupConfig): any {
    sysquePopupConfig.component = PlaceCouplingComponent;
   const placeCoupling = new PlaceCoupling();
    
    placeCoupling.systemName="MySystem";
    sysquePopupConfig.data = placeCoupling;
    sysquePopupConfig.component.data = sysquePopupConfig.data
    sysquePopupConfig.dragEnabled = true;
    sysquePopupConfig.visible = true;
    sysquePopupConfig.width = 650;
    sysquePopupConfig.height = 550;
    sysquePopupConfig.componentTitle = "Place Couplings";
    sysquePopupConfig.hideOnOutsideClick = false;
    sysquePopupConfig.showCloseButton = true;
  }
}