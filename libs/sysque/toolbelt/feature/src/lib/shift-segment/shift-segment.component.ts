/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'sysque-shift-segment',
  templateUrl: './shift-segment.component.html',
  styleUrls: ['./shift-segment.component.scss'],
})
export class ShiftSegmentComponent {
  @Output() emitShiftValue = new EventEmitter<any>();

  emitShiftCommand(shiftDirection: string) {
    this.emitShiftValue.emit(shiftDirection);
  }
}
