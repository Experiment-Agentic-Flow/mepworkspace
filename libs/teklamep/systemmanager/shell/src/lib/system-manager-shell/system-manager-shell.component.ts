/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import * as util from '@hcworkspace/teklamep/systemmanager/util';
import * as List from './list.json';

@Component({
  selector: 'hcworkspace-system-manager-shell',
  templateUrl: './system-manager-shell.component.html',
  styleUrls: ['./system-manager-shell.component.scss']
})
export class SystemManagerShellComponent implements OnInit {
  constructor() {}

  disciplineList: Array<util.Property>;
  systemTypeList: Array<util.Property>;
  systemNameCodeList: Array<util.Property>;
  private objectList: Array<util.SystemProperties>;
  private stringList = JSON.stringify(List);

  private populateLists() {
    this.disciplineList = new Array<util.Property>();
    this.systemTypeList = new Array<util.Property>();
    this.systemNameCodeList = new Array<util.Property>();
    this.objectList.forEach((element: util.SystemProperties) => {
      this.disciplineList.push({ name: element.discipline });
      this.systemTypeList.push({ name: element.systemType });
      this.systemNameCodeList.push({ name: element.systemName, code: element.systemCode });
    });
  }

  ngOnInit() {
    this.objectList = JSON.parse(this.stringList);
    this.populateLists();
  }
}
