/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'sysque-location-options-line',
  templateUrl: './sysque-location-options-line.component.html',
  styleUrls: ['./sysque-location-options-line.component.scss'],
})
export class SysqueLocationOptionsLineComponent {
  @Input() label: string;
  @Input() placeholder: string;
  @Input() locationPath$: Observable<string>;
  @Output() getPath = new EventEmitter<any>();
  @Output() valueChanged: EventEmitter<any> = new EventEmitter<any>();

  onClick() {
    this.getPath.emit();
  }

  onValueChanged($event: any) {
    this.valueChanged.emit($event);
  }
}
