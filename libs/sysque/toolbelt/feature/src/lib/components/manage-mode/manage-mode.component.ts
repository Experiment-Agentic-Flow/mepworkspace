/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter,  Input, Output } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Observable } from 'rxjs';

@Component({
  selector: 'sysque-manage-mode',
  templateUrl: './manage-mode.component.html',
  styleUrls: ['./manage-mode.component.scss'],
})
export class ManageModeComponent  {
 
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();
  @Input() isManageMode: boolean = false;
  stateCategoryList$: Observable<TabDescription[]>;
  stateFittingsList$: Observable<Item[]>;
  sourceStateSystemInfo$: Observable<SystemInfo[]>;
  sourceStateCategoryList$: Observable<TabDescription[]>;
  destinationStateSystemInfo$: Observable<SystemInfo[]>;
  destinationStateCategoryList$: Observable<TabDescription[]>;

  addFittingMode = true;

  onDoneClick() {
    this.notifyDoneClick.emit();
  }

}
