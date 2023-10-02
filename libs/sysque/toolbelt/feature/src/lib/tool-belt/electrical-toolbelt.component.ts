import { Component, Input } from '@angular/core';
import { ToolGroup } from '../../../../data-access/src/lib/models/tool-item-group';
import { ShiftAction } from '../../../../data-access/src/lib/models/shift-action';
import { RotationDirection } from '../../../../data-access/src/lib/models/rotation-direction';
import { Store } from '@ngrx/store';
import { ShowSysquePopupAction } from '../../../../data-access/src/lib/+state/toolbelt.actions';
import { AboutDialogComponent } from '../about-dialog/about-dialog.component';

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
      this.store.dispatch(ShowSysquePopupAction({comp: AboutDialogComponent}))
     }
}
