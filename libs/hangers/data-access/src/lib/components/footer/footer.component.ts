/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

@Component({
  selector: 'mep-hangers-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  placeButtonEnableState: boolean;
  placeButtonTextName: string;
  cancelButtonEnableState: boolean;
  cancelButtonTextName: string;

  constructor(private messageHandler: DotNetRequestMessageService) {}

  ngOnInit() {
    this.placeButtonTextName = 'Place';
    this.placeButtonEnableState = true;
    this.cancelButtonTextName = 'Cancel';
    this.cancelButtonEnableState = true;
  }

  sendPlaceCommand() {
    this.messageHandler.sendRequest('OnPlaceCommand', [
      "fitting=x;equaldistance=true/false"]);
  }
}
