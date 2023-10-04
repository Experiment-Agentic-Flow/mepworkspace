import { Component, Input } from '@angular/core';

import { Store } from '@ngrx/store';
import { AboutDialogComponent } from '../about-dialog/about-dialog.component';
import { ToolGroup } from '../models/tool-item-group';
import { RotationDirection } from '../models/rotation-direction';
import { SysquePopupConfig } from '../models/sysque-popup-config';
import { AboutInfo } from '../models/about-info';
import { ShiftAction } from '../models/shift-action';
import { ShowSysquePopupAction } from '../+state/toolbelt.actions';
import { SysqueSystemOptionsComponent } from 'libs/sysque/shared/ui/src/lib/components/sysque-system-options/sysque-system-options.component';

@Component({
  selector: 'hcworkspace-electrical-toolbelt',
  templateUrl: './electrical-toolbelt.component.html',
  styleUrls: ['./electrical-toolbelt.component.scss'],
})
export class ElectricalToolbeltComponent {
    @Input() toolItems: ToolGroup[];
    rotationValue: number;
    rotationDirection: RotationDirection;
    shiftAction: ShiftAction;
    infoDialogVisible=false;
    constructor(private store: Store) { }

    emitRotationValue(value: number, direction: RotationDirection):void{
      //todo
      this.rotationValue = value;
      this.rotationDirection = direction;
      console.log(`Rotation value: ${value} --- Rotation direction: ${direction}` );
    }

    emitShiftValue( shiftAction :ShiftAction){
      //todo
      this.shiftAction = shiftAction;
      console.log(`Shift value: ${JSON.stringify(shiftAction)} ` );
     }

     showSysquePopup(){
      const sysquePopupConfig = new SysquePopupConfig();
      // sysquePopupConfig.component = AboutDialogComponent;
      // sysquePopupConfig.data= new AboutInfo();
      // (sysquePopupConfig.data as AboutInfo).companyName = "Trimble Inc";
      // (sysquePopupConfig.data as AboutInfo).productName = "SysQue Electrcial";
      // (sysquePopupConfig.data as AboutInfo).version = "1.0.2";
      // (sysquePopupConfig.data as AboutInfo).copyrights = "© Copyright 2023, Trimble Inc.";
      // (sysquePopupConfig.data as AboutInfo).useremail = "dummyuser@trimble.com";
      // sysquePopupConfig.dragEnabled = true;
      // sysquePopupConfig.visible = true;
      // sysquePopupConfig.width = 700;
      // sysquePopupConfig.height = 700;
      // sysquePopupConfig.title = "SysQue Electrcial";
      // sysquePopupConfig.hideOnOutsideClick = false;
      // sysquePopupConfig.showCloseButton = true;

       sysquePopupConfig.component = SysqueSystemOptionsComponent;
      sysquePopupConfig.data= null;
      // (sysquePopupConfig.data as AboutInfo).companyName = "Trimble Inc";
      // (sysquePopupConfig.data as AboutInfo).productName = "SysQue Electrcial";
      // (sysquePopupConfig.data as AboutInfo).version = "1.0.2";
      // (sysquePopupConfig.data as AboutInfo).copyrights = "© Copyright 2023, Trimble Inc.";
      // (sysquePopupConfig.data as AboutInfo).useremail = "dummyuser@trimble.com";
      // sysquePopupConfig.dragEnabled = true;
      // sysquePopupConfig.visible = true;
      // sysquePopupConfig.width = 700;
      // sysquePopupConfig.height = 700;
      // sysquePopupConfig.title = "SysQue Electrcial";
      // sysquePopupConfig.hideOnOutsideClick = false;
      // sysquePopupConfig.showCloseButton = true;


      this.store.dispatch(ShowSysquePopupAction({sysquePopupConfig: sysquePopupConfig}));
     }
}
