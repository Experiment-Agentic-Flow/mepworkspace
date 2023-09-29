import { Component, Input } from '@angular/core';
import { RotationDirection } from '../../../../data-access/src/lib/models/rotation-direction';

@Component({
  selector: 'hcworkspace-rotate-segment',
  templateUrl: './rotate-segment.component.html',
  styleUrls: ['./rotate-segment.component.scss'],

})
export class RotateSegmentComponent {
  
  @Input() emitRotationValue;
   
   LEFT = RotationDirection.Left;
   RIGHT = RotationDirection.Right;
   rotationValue: number;
   direction:RotationDirection;

   constructor() { 
    this.emitRotationValue = this.emitRotationValue?.bind(this);
    }


  updateRotationValue(e:any){
    this.rotationValue = e.value;
  }

  emitRotationCommand( direction:RotationDirection){
    this.direction = direction;
    this.emitRotationValue(this.rotationValue, direction);
  }
  
}
