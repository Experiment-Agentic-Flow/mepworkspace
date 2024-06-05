/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { FittingTreeViewComponent } from '../add-fitting-tab/fitting-tree-view/fitting-tree-view.component';

import { AddFittingTabComponent } from '../add-fitting-tab/add-fitting-tab.component';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { Subscription } from 'rxjs';
import {
  ADD_FITTING_MODE_FACADE_TOKEN,
  IAddFittingModeFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-mode-facade-interface';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { PastedItemsInfo } from '../../models/pasted-items-info';
import { AddFittingPanelFrameComponent } from '../add-fitting-panel-frame/add-fitting-panel-frame.component';
import { SysQueStateService } from '../../../../../utils/src/lib/sysque-electrical-state/sysque-elecrical-state.service';
import { SysQueCopyPasteService } from '../../../../../utils/src/lib/sysque-copy-paste/sysque-copy-paste.service';

@Component({
  selector: 'sysque-add-fitting-mode',
  templateUrl: './add-fitting-mode.component.html',
  styleUrls: ['./add-fitting-mode.component.scss'],
})
export class AddFittingModeComponent implements OnInit, OnDestroy {
  public warningMessage: string = '';
  public alertType = AlertType.Warning;
  public fittingTreeView: FittingTreeViewComponent;
  public subscription: Subscription;
  public componentTitle = '';

  @Input() isManageMode: boolean = false;
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();
  @ViewChild('tabPanel') tabPanel: AddFittingTabComponent;

  public dialogTitle = '';
  public dialogContent = '';
  public replaceAll = false;
  public showDialog = false;
  public duplicateItemList: PastedItemsInfo[];
  public duplicateListIndex = 0;
  public itemName: string = '';
  public currentItem: Item;
  public srcSelectedSystem: string;
  public destSelectedSystem: string;
  @ViewChild(AddFittingPanelFrameComponent) child: AddFittingPanelFrameComponent;

  constructor(
    @Inject(ADD_FITTING_MODE_FACADE_TOKEN) public facade: IAddFittingModeFacade,
    private cdr: ChangeDetectorRef,
    private service: SysQueStateService,
    public copyPasteService: SysQueCopyPasteService
  ) {}

  public ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  public ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  public handleStorageEvent(event: StorageEvent): void {
    if (event.newValue === '') {
      return;
    }
    // Commented for now, Will be fided in different ticket.
    // if(event.key === GlobalConstants.SYSTEM_CREATION_SUCCESS || GlobalConstants.SYSTEM_RENAMED_SUCCESS || GlobalConstants.SYSTEM_DELETED_SUCCESS){
    //   const result = this.facade.updateSystemList();
    //   result.subscribe((response)=>{
    //     this.service.updateProperty('systemList', response);
    //   });
    // }

    // if(event.key === GlobalConstants.CATEGORY_CREATION_SUCCESS || GlobalConstants.CATEGORY_RENAMED_SUCCESS){
    //   let state = this.service.getElectricalState();
    //   this.facade.getCategories(state.selectedSystem).subscribe((response)=>{
    //     state.categoryList = response;
    //     state.fittingList = [];
    //     state.selectedCategory = response[response.length - 1].tabName;
    //   })
    //   this.service.setElectricalState(state);
    // }

    if (event.key === GlobalConstants.ADD_TO_SYSTEM_ALERT) {
      this.warningMessage = JSON.parse(event.newValue);
    }

    if (event.key === GlobalConstants.DuplicateItemsUpdate) {
      const response = JSON.parse(event.newValue);
      if (response) {
        this.onShowDuplicateError(this.duplicateItemList);
      }
    }

    this.cdr.detectChanges();
  }

  public onDismissClick(): void {
    this.warningMessage = '';
  }

  public onDoneClick(): void {
    this.notifyDoneClick.emit();
  }

  //#region Copy Paste logic

  public onPasteError(event: string): void {
    this.warningMessage = event;
    this.alertType = AlertType.Warning;
    this.showDialog = false;

    setTimeout(() => {
      this.warningMessage = '';
    }, 3000);
  }

  public onShowDuplicateError(event: PastedItemsInfo[]): void {
    if (this.duplicateItemList && this.duplicateListIndex > this.duplicateItemList.length - 1) {
      this.executePasteLogic();
      return;
    }
    if (!this.duplicateItemList) {
      this.copyPasteService.setDuplicateItemsList([]);
      this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, false);
      this.duplicateItemList = event;
      this.replaceAll = false;
    }

    if (!this.replaceAll) {
      this.getAlertInfo();
    }
  }

  public executePasteLogic(): void {
    this.duplicateItemList = this.duplicateItemList.filter((item) => !item.isCancel);
    if (this.duplicateItemList.length > 0) {
      this.copyPasteService.setDuplicateItemsList(this.duplicateItemList);
      this.facade.updateLocalStorage(GlobalConstants.CanExecutePasteLogic, true);
    }
    this.duplicateItemList = null;
    this.duplicateListIndex = 0;
    this.replaceAll = false;
  }

  public getAlertInfo(): void {
    this.itemName = this.duplicateItemList[this.duplicateListIndex].copiedItem.name;
    this.currentItem = this.duplicateItemList[this.duplicateListIndex].copiedItem;
    this.srcSelectedSystem = this.duplicateItemList[this.duplicateListIndex].srcSystemName;
    this.destSelectedSystem = this.duplicateItemList[this.duplicateListIndex].destSystemName;
    this.dialogTitle = GlobalConstants.ReplaceItemTitle;
    this.dialogContent = GlobalConstants.ReplaceItemContent + this.itemName + ' in ' + this.destSelectedSystem + '?';
    this.showDialog = true;
    this.duplicateListIndex++;
  }

  public onReplaceClick(): void {
    if (this.replaceAll) {
      this.updateItemsOnReplaceAllCheck();
    } else {
      this.updateItemsOnReplaceClick();
    }
  }

  public updateItemsOnReplaceClick(): void {
    this.showDialog = false;
    let indexToUpdate = this.duplicateItemList.findIndex((item) => item.copiedItem.name === this.itemName);
    this.duplicateItemList[indexToUpdate].isReplace = true;
    this.copyPasteService.setDuplicateItemsList(this.duplicateItemList);
    this.onShowDuplicateError(this.duplicateItemList);
  }

  public onCancelClick(): void {
    this.showDialog = false;
    let indexToUpdate = this.duplicateItemList.findIndex((item) => item.copiedItem.name === this.itemName);
    this.duplicateItemList[indexToUpdate].isCancel = true;
    if (this.replaceAll) {
      this.replaceAll = false;
    }
    this.child.removeItem(this.currentItem);
  }

  public onReplaceAll(event: any): void {
    this.replaceAll = event.detail;
  }

  public updateItemsOnReplaceAllCheck(): void {
    this.showDialog = false;
    this.duplicateItemList = this.duplicateItemList.map((item) => {
      if (item.isDuplicate) {
        return { ...item, isReplaceAll: true };
      } else {
        return item;
      }
    });
    this.executePasteLogic();
  }

  //#endregion

  onShowInEnclosingFolder(item: Item): void {
    this.switchTab();
    this.subscription = this.getTreeViewInstance();
    let parentItem = this.getParentFolder(item);
    if (!parentItem) {
      return;
    }
    this.expandItem(parentItem);
    const itemName = item.itemPath.split('\\').pop().toLocaleLowerCase();
    const selectedItem = this.selectItemBasedOnName(parentItem, itemName);
    this.fittingTreeView.showInEnclosingFolder(selectedItem);
  }

  private switchTab(): void {
    this.tabPanel.addFittingtabPanel.dxTabPanel.instance.option('selectedIndex', 1);
  }

  private getTreeViewInstance(): Subscription {
    return this.facade.getFittingTreeViewInstance().subscribe((fittingTreeView: FittingTreeViewComponent) => {
      this.fittingTreeView = fittingTreeView;
    });
  }

  private getParentFolder(item: Item): FittingTreeView {
    const itemFolderPath = item.itemPath.split('\\').slice(0, -1).join('\\');
    let parentItem = this.facade.getTreeViewItem(this.fittingTreeView.dataSource, itemFolderPath);
    return parentItem;
  }

  private expandItem(item: FittingTreeView): void {
    this.fittingTreeView.expandItem(item);
    this.fittingTreeView.treeView.instance.option('items', this.fittingTreeView.dataSource);
  }

  private selectItemBasedOnName(item: FittingTreeView, name: string): FittingTreeView {
    const selectedItem = item.items.find((x) => x.text.toLocaleLowerCase() === name);
    this.fittingTreeView.onItemClick(selectedItem);
    this.fittingTreeView.treeView.instance.selectItem(selectedItem);
    return selectedItem;
  }
}
