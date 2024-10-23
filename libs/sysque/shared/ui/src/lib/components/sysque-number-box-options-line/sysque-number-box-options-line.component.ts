/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SysqueNumberBoxVM } from '../../models/sysque-number-box-vm';

@Component({
  selector: 'sysque-number-box-options-line',
  templateUrl: './sysque-number-box-options-line.component.html',
  styleUrls: ['./sysque-number-box-options-line.component.scss']
})
export class SysqueNumberBoxOptionsLineComponent implements OnInit {
  @Input() label: string;
  @Input() numberBoxItems: SysqueNumberBoxVM[];
  @Input() showSpinButtons: boolean;
  @Output() valueChanged: EventEmitter<{ value: number; label: string }> = new EventEmitter<{
    value: number;
    label: string;
  }>();

  public items = [];

  public ngOnInit(): void {
    for (let value of this.numberBoxItems) {
      if (value.isAngle) {
        this.items.push({
          label: value.label,
          value: value.value,
          isAngle: value.isAngle,
          unit: '0#°',
          height: value.height,
          width: value.width,
          disabled: value.disabled,
          minValue: value.minValue
        });
      } else {
        this.items.push({
          label: value.label,
          value: value.value,
          isMetric: value.isMetric,
          unit: value.isMetric ? '0#.#####mm' : value.isInFeet ? '0#.##### (feet.)' : '0#.#####"',
          height: value.height,
          width: value.width,
          disabled: value.disabled,
          minValue: value.minValue
        });
      }
    }
  }

  public onValueChanged($event: number, label: string): void {
    this.valueChanged.emit({ value: $event, label: label });
  }
}
