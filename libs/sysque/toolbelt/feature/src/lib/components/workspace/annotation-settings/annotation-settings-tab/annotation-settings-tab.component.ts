/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit} from '@angular/core';
import { SysqueTabModel } from 'libs/sysque/shared/ui/src/lib/models/sysque-tab-model';
import { CableTrayComponent } from './cable-tray/cable-tray.component';
import { ConduitSettingsComponent } from './conduit-settings/conduit-settings.component';
import { IAnnotationSettingsInterface } from "../../../../../../../data-access/src/lib/domain/facades-models/annotation-settings-interface";

@Component({
  selector: 'sysque-annotation-settings-tab',
  templateUrl: './annotation-settings-tab.component.html',
  styleUrls: ['./annotation-settings-tab.component.scss'],
})
export class AnnotationSettingsTabComponent implements OnInit, IAnnotationSettingsInterface {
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

  reload(): void {
    this.ngOnInit();
  }

}
