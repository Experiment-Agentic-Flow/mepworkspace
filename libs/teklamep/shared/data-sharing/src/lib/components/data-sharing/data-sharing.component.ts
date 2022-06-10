/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-data-sharing',
  templateUrl: './data-sharing.component.html',
  styleUrls: ['./data-sharing.component.scss']
})
export class DataSharingComponent implements OnInit {

  constructor() {}
  
  @Input() imagePath = '';
  @Input() logoPath = '';
  @Input() title = '';
  @Input() text = '';
  @Input() buttonText = '';
  @Input() closeButton = false;
  @Input() accepted: boolean | null = null;
  @Output() consent = new EventEmitter();
  @Output() errorResponse = new EventEmitter();

  ngOnInit(): void{
  }

  public close() {
    this.consent.emit(false);
  }

  public submit(){
    this.consent.emit(this.accepted);
  }
}
