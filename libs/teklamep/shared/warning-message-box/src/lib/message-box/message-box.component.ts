/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'hcworkspace-warning-message-box',
  templateUrl: './message-box.component.html',
  styleUrls: ['./message-box.component.scss']
})
export class MessageBoxComponent implements OnInit {
  @Input() title: string;
  @Input() warningText: string;
  @Input() confirmationButtonText: string;
  @Input() isCancelVisible: boolean;
  @Output() confirmationClick = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit() {}

  confirmClick() {
    this.confirmationClick.emit(true);
  }

  closeClick() {
    this.confirmationClick.emit(false);
  }
}
