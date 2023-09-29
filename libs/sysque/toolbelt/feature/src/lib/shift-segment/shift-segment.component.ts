import { Component, Input } from '@angular/core';
import { ShiftAction } from '../../../../data-access/src/lib/models/shift-action';

@Component({
  selector: 'hcworkspace-shift-segment',
  templateUrl: './shift-segment.component.html',
  styleUrls: ['./shift-segment.component.scss'],
})
export class ShiftSegmentComponent {
    
    @Input() emitShiftValue;
    
  
    emitShiftCommand(update:ShiftAction){
      this.emitShiftValue(update);
    }
}
