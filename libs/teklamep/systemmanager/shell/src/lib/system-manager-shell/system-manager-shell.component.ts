/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { SystemManagerReceiveController } from './system-manager-receive.controller';
import { ReceiveMessageHandler } from '@hcworkspace/teklamep/shared/web-browser-bridge';
import { SystemManagerRequestController } from './system-manager-request.controller';
import * as Lists from './lists.json';
import * as util from '@hcworkspace/teklamep/systemmanager/util';
import * as List from './list.json';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss'],
})
export class SystemManagerShellComponent implements OnInit {
  isWarningVisible = false;
  itemToDelete: string;
  disciplineList: Array<util.ListProperty>;
  systemTypeList: Array<util.ListProperty>;
  systemNameCodeList: Array<util.ListProperty>;
  private objectList: Array<util.SystemProperties>;
  private stringList = JSON.stringify(List);

  constructor(private controller: SystemManagerRequestController, receiveMessageService: ReceiveMessageHandler) {
    const recieveController = new SystemManagerReceiveController();
    receiveMessageService.registerController(recieveController);
  }

  ngOnInit() {
    this.objectList = JSON.parse(this.stringList);
    this.populateLists();
  }

  private populateLists() {
    this.disciplineList = new Array<util.ListProperty>();
    this.systemTypeList = new Array<util.ListProperty>();
    this.systemNameCodeList = new Array<util.ListProperty>();
    this.objectList.forEach((element: util.SystemProperties) => {
      this.disciplineList.push({ name: element.discipline });
      this.systemTypeList.push({ name: element.systemType });
      this.systemNameCodeList.push({ name: element.systemName, code: element.systemCode });
    });
  }

  /**
   * Method called when the delete warning window is closed
   * @param confirmation
   */
  deleteWarningConfirmation(confirmation: boolean) {
    this.isWarningVisible = false;
  }
}
