/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output, ViewChild} from '@angular/core';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Observable } from 'rxjs';
import { DuplicateItemStatus } from '../../models/duplicate-items-status';
import { IManageModePanelFrameFacade, MANAGE_MODE_PANEL_FRAME_FACADE_TOKEN,} from '../../../../../data-access/src/lib/domain/facades-models/manage-mode-panel-frame-facade-interface';
import { ManageModeDestPanelFrameComponent } from '../manage-mode-dest-panel-frame/manage-mode-dest-panel-frame.component';
import { GlobalConstants } from '../../constants/global-constants';
import { PastedItemsInfo } from '../../models/pasted-items-info';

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
  pasteFitting: PastedItemsInfo[] = [];
  duplicateItemList: PastedItemsInfo[];
  duplicateListIndex = 0;
  fittingName: string = '';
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
    if (event.key === GlobalConstants.DuplicateFittingUpdate) {
      if (event.newValue === '') {
        return;
      }
      const response = JSON.parse(event.newValue);
      if (response) {
        this.onShowDuplicateError(this.duplicateItemList);
      } else {
        this.replaceAll = false;
      }
    }
  }

  onPasteError(event: string) {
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
  onShowDuplicateError(event: PastedItemsInfo[]) {
    if (this.duplicateItemList && this.duplicateListIndex > this.duplicateItemList.length - 1) {
       this.executePasteLogic();
      return;
    }
    if (!this.duplicateItemList) {
      this.facade.updateLocalStorage(GlobalConstants.ReplaceFittingUpdate, []);
      this.facade.updateLocalStorage("ExecutePasteLogic", false);
      this.duplicateItemList = event.filter((x) => x.isDuplicate);
      this.pasteFitting = event;
      this.replaceAll = false;
    }

    this.showAlert = false;
    if (!this.replaceAll) {
      this.getAlertInfo();
    }
  }

   executePasteLogic() {
    this.pasteFitting = this.pasteFitting.filter(item => !item.isCancel);
    if (this.pasteFitting.length > 0) {
      this.facade.updateLocalStorage(GlobalConstants.ReplaceFittingUpdate, this.pasteFitting);
      this.facade.updateLocalStorage("ExecutePasteLogic", true);
    }
    this.duplicateItemList = null;
    this.duplicateListIndex = 0;
  }

  getAlertInfo() {
    {
      this.fittingName = this.duplicateItemList[this.duplicateListIndex].copiedItem.name;
      this.currentItem = this.duplicateItemList[this.duplicateListIndex].copiedItem;
      this.srcSelectedSystem = this.duplicateItemList[this.duplicateListIndex].srcSystemName;
      this.destSelectedSystem = this.duplicateItemList[this.duplicateListIndex].destSystemName;
      this.showDialog = true;
      this.duplicateListIndex++;
    }
  }

  onReplaceClick() {
    if (this.replaceAll) {
      this.replaceAllCheck();
    } else {
      this.replaceCheck();
    }
  }

  replaceCheck() {
    this.showDialog = false;
    let indexToUpdate = this.pasteFitting.findIndex((item) => item.copiedItem.name === this.fittingName);

    this.pasteFitting[indexToUpdate].isReplace = true;
    this.child.onReplaceStatus(true);
  }

  onCancelClick() {
    this.showDialog = false;
    let indexToUpdate = this.pasteFitting.findIndex((item) =>  item.copiedItem.name === this.fittingName);
    this.pasteFitting[indexToUpdate].isCancel = true;
  //  this.pasteFitting.splice(indexToUpdate, 1);
    this.child.removeItem(this.currentItem);
  }
  onReplaceAll(event: any) {
    {
      this.replaceAll = event.detail;
    }
  }

  replaceAllCheck() {
    this.showDialog = false;
   // this.pasteFitting.forEach((x) => (x.isReplaceAll = true));
    this.pasteFitting = this.pasteFitting.map(item => {
      if (item.isDuplicate) {
        return { ...item, isReplaceAll: true };
      } else {
        return item;
      }
    });
    this.executePasteLogic();
  }
}
