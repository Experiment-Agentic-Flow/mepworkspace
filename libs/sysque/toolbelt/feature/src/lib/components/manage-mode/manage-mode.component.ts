/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Observable } from 'rxjs';
import { ManageModeSrcPanelFrameComponent } from '../manage-mode-src-panel-frame/manage-mode-src-panel-frame.component';
import { CopyPasteFittingStatusInfo } from '../../models/copy-paste-fitting-info';
import {
  IManageModePanelFrameFacade,
  MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { ManageModeDestPanelFrameComponent } from '../manage-mode-dest-panel-frame/manage-mode-dest-panel-frame.component';

@Component({
  selector: 'sysque-manage-mode',
  templateUrl: './manage-mode.component.html',
  styleUrls: ['./manage-mode.component.scss'],
})
export class ManageModeComponent implements OnInit {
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
  warningMessage: string = '';
  showAlert = false;
  replaceAll = false;
  replace = false;
  showDialog = false;
  alertType = AlertType.Warning;
  pasteFitting: CopyPasteFittingStatusInfo[] = [];
  duplicateItemList: CopyPasteFittingStatusInfo[];
  duplicateListIndex = 0;
  fiitngName: string = '';
  currentItem: Item;
  srcSelectedSystem: string;
  destSelectedSystem: string;
  @ViewChild(ManageModeDestPanelFrameComponent) child: ManageModeDestPanelFrameComponent;

  constructor(@Inject(MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN) private facade: IManageModePanelFrameFacade) {}
  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }
  onDoneClick() {
    this.notifyDoneClick.emit();
  }
  public handleStorageEvent(event: StorageEvent): void {
    debugger;
    if (event.key === 'duplicateFittingUpdate') {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response) {
        this.onShowDuplicateError(this.duplicateItemList);
        console.log('duplicateFittingUpdate', response);
      } else {
        this.replaceAll = false;
      }
    }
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
    if (this.duplicateItemList && this.duplicateListIndex > this.duplicateItemList.length - 1) {
      this.facade.updateLocalStorage('replaceFittingUpdate', this.pasteFitting);
      this.duplicateItemList = null;
      this.duplicateListIndex = 0;
      return;
    }
    if (!this.duplicateItemList) {
      this.facade.updateLocalStorage('replaceFittingUpdate', []);
      this.duplicateItemList = event;
      this.pasteFitting = event;
      this.replaceAll = false;
    }

    this.showAlert = false;
    if (!this.replaceAll) {
      {
        debugger;
        this.fiitngName = this.duplicateItemList[this.duplicateListIndex].fittingName;
        this.currentItem = this.duplicateItemList[this.duplicateListIndex].item;
        this.srcSelectedSystem = this.duplicateItemList[this.duplicateListIndex].srcSelectedSystem;
        this.destSelectedSystem = this.duplicateItemList[this.duplicateListIndex].destSelectedSystem;
        // Do you wish to replace the items in [System Name] with the selected items from [System Name]
        this.warningMessage =
          'Do you wish to replace the items in' +
          '<b>[' +
          [this.duplicateItemList[this.duplicateListIndex].destSelectedSystem] +
          ']</b>' +
          'with the selected items from ' +
          [this.duplicateItemList[this.duplicateListIndex].srcSelectedSystem];
        ("'");
        this.showDialog = true;
        this.duplicateListIndex++;
      }
    }
  }

  onReplaceClick() {
    debugger;
    if (this.replaceAll) {
      this.replaceAllCheck();
    } else {
      this.replaceCheck();
    }
  }

  private replaceCheck() {
    this.showDialog = false;
    let indexToUpdate = this.pasteFitting.findIndex((item) => item.fittingName === this.fiitngName);

    this.pasteFitting[indexToUpdate].isReplace = true;
    this.child.onReplaceStatus();
  }

  onCancelClick() {
    debugger;
    this.showDialog = false;
    let indexToUpdate = this.pasteFitting.findIndex((item) => item.fittingName === this.fiitngName);
    this.pasteFitting[indexToUpdate].isCancel = true;
    this.child.removeFitting(this.currentItem);
  }
  onReplaceAll(event: any) {
    {
      console.log('Replace All', event);
      this.replaceAll = true;
    }
  }

  private replaceAllCheck() {
    this.replaceAll = true;
    this.showDialog = false;
    this.pasteFitting.forEach((x) => (x.isReplaceAll = true));
    this.facade.updateLocalStorage('replaceFittingUpdate', this.pasteFitting);
    this.child.onReplaceAllStatus();
  }
}
