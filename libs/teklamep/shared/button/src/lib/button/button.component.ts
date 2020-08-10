/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'hcworkspace-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent implements OnInit {
  @Input() label: string;
  @Input() isPrimary: boolean;
  @Input() isDisabled: boolean;
  @Output() clicked = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {}

  onClick(): void {
    this.clicked.emit(`${this.label} button was pressed`);
  }
}
