/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component } from '@angular/core';
import { SysqueTabModel } from 'libs/sysque/shared/ui/src/lib/models/sysque-tab-model';
import { ConduitHangerAttributesComponent } from './conduit-hanger-attributes/conduit-hanger-attributes.component';

@Component({
  selector: 'sysque-conduit-hanger-tab',
  templateUrl: './conduit-hanger-tab.component.html',
  styleUrls: ['./conduit-hanger-tab.component.scss'],
  standalone: false,
})
export class ConduitHangerTabComponent {
  public content: SysqueTabModel[] = [];

  constructor() {
    this.loadData();
  }

  public loadData(): void {
    this.content = [
      {
        component: ConduitHangerAttributesComponent,
        name: 'Attributes',
        inputs: null,
      },
      {
        component: ConduitHangerAttributesComponent,
        name: 'Placement',
        inputs: null,
      },
      {
        component: ConduitHangerAttributesComponent,
        name: 'Nominal Sizes',
        inputs: null,
      },
    ];
  }

  public titleClick(e: any): void {}
}
