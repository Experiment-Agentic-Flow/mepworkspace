import { Component, Input } from '@angular/core';
import { ToolGroup } from '../models/tool-item-group';
import { ShiftAction } from '../models/shift-action';
import { RotationDirection } from '../models/rotation-direction';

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
}
