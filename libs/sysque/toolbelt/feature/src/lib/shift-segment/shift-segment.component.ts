import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ShiftAction } from '../models/shift-action';

@Component({
  selector: 'hcworkspace-shift-segment',
  templateUrl: './shift-segment.component.html',
  styleUrls: ['./shift-segment.component.scss'],
})
export class ShiftSegmentComponent {
    
    @Output() emitShiftValue: EventEmitter<ShiftAction> = new EventEmitter<ShiftAction>(); ;
    
  
    emitShiftCommand(update:ShiftAction){
      this.emitShiftValue.emit(update);
    }
}
