/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, Output, ViewChild } from '@angular/core';
import { AlertType } from 'libs/sysque/shared/ui/src/lib/enums/alert-types';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Observable } from 'rxjs';
import { ManageModeSrcPanelFrameComponent } from '../manage-mode-src-panel-frame/manage-mode-src-panel-frame.component';
import { CopyPasteFittingStatusInfo } from '../../models/copy-paste-fitting-info';

@Component({
  selector: 'sysque-manage-mode',
  templateUrl: './manage-mode.component.html',
  styleUrls: ['./manage-mode.component.scss'],
})
export class ManageModeComponent  {
 
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();
  @Output() replaceStatus = new EventEmitter<boolean[]>();
  @Input() isManageMode: boolean = false;
  stateCategoryList$: Observable<TabDescription[]>;
  stateFittingsList$: Observable<Item[]>;
  sourceStateSystemInfo$: Observable<SystemInfo[]>;
  sourceStateCategoryList$: Observable<TabDescription[]>;
  destinationStateSystemInfo$: Observable<SystemInfo[]>;
  destinationStateCategoryList$: Observable<TabDescription[]>;

  addFittingMode = true;
  warningMessage: string ='';
  showAlert = false;
  replaceAll = false;
  replace= false;
  showDialog = false;
  alertType = AlertType.Warning;
  pasteFitting:CopyPasteFittingStatusInfo[] = [];
  fiitngName: string="";
  @ViewChild(ManageModeSrcPanelFrameComponent) child: ManageModeSrcPanelFrameComponent;

  onDoneClick() {
    this.notifyDoneClick.emit();
  }

  onPasteError(event: string) {
    console.log('Paste warning', event);
      this.warningMessage = event;
      this.alertType = AlertType.Warning;
      this.showAlert = true;
      this.showDialog = false;
    
  }
  onDismissClick() {
    this.warningMessage = '';
    this.alertType = AlertType.Warning;
    this.showAlert = false;
  }
  onShowDuplicateError(event: CopyPasteFittingStatusInfo[]) {
  debugger;
  this.pasteFitting=event;
    this.showAlert = false;
    if(!this.replaceAll)
    {
   event.forEach(async (ele) => {
   while(!ele.isReplace)
   {
    await this.checkfName(ele);
   }
    });
   
  }
 
  }
  async checkfName(ele: CopyPasteFittingStatusInfo)
  {
    
    while(!this.showDialog)
    {
      this.fiitngName = ele.fittingName;
      this.warningMessage= "'" + ele.fittingName + "' is already exists, do you want to replace?";
      this.showDialog = true;
    }
  }

  onReplaceClick() {
    debugger;
    this.showDialog = false;
   let indexToUpdate = this.pasteFitting.findIndex(item => item.fittingName === this.fiitngName);
    this.pasteFitting[0].isReplace = true;
   // this.child.onReplaceStatus([true, false]);
   
  }

  onCancelClick() {
    this.showDialog = false;
  }
  onReplaceAll(event: any) {
    {
      debugger;
      this.replaceAll=true;
      this.showDialog = false;
      this.pasteFitting.forEach(x=>x.isReplaceAll=true);
     // this.child.onReplaceStatus([false, true]);
    }
  }

}
