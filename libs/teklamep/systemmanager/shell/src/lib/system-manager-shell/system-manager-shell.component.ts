/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { SystemManagerReceiveController } from './system-manager-receive.controller';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import * as Lists from './lists.json';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  public firstlist = Lists.firstlist;
  public secondlist = Lists.secondlist;
  public thirdlist = Lists.thirdlist;
  readonly boundMethodNameSecondaryButton = 'closeWindow';

  constructor(private controller: SystemManagerRequestController, receiveMessageService: ReceiveMessageHandler) {
    const recieveController = new SystemManagerReceiveController();
    receiveMessageService.registerController(recieveController);
  }

  ngOnInit() {
    const properties = this.controller.getSystemProperties();
  }

  // TODO: modify when properties are added
  closeUI() {}
}
