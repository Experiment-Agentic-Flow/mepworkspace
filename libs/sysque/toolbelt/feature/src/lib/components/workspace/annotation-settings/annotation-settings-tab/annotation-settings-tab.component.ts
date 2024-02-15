/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { SysqueTabModel } from 'libs/sysque/shared/ui/src/lib/models/sysque-tab-model';
import { CableTrayComponent } from './cable-tray/cable-tray.component';
import { ConduitSettingsComponent } from './conduit-settings/conduit-settings.component';

@Component({
  selector: 'sysque-annotation-settings-tab',
  templateUrl: './annotation-settings-tab.component.html',
  styleUrls: ['./annotation-settings-tab.component.scss'],
})
export class AnnotationSettingsTabComponent implements OnInit {
  content: SysqueTabModel[] = [];

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.content = [
      {
        component: CableTrayComponent,
        name: 'Cable Tray',
        inputs: null
      },
      {
        component: ConduitSettingsComponent,
        name: 'Conduit Settings',
        inputs: null
      },
    ]
  }
}
