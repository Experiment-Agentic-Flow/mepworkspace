/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { GlobalConstants } from '../../constants/global-constants';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { FittingTreeViewComponent } from '../add-fitting-tab/fitting-tree-view/fitting-tree-view.component';

import { AddFittingTabComponent } from '../add-fitting-tab/add-fitting-tab.component';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { Subscription } from 'rxjs';
import { ADD_FITTING_MODE_FACADE_TOKEN, IAddFittingModeFacade } from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-mode-facade-interface';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';

@Component({
  selector: 'sysque-add-fitting-mode',
  templateUrl: './add-fitting-mode.component.html',
  styleUrls: ['./add-fitting-mode.component.scss'],
})
export class AddFittingModeComponent implements OnInit, OnDestroy {
  warningMessage: string = '';
  alertType = AlertType.Warning;
  fittingTreeView: FittingTreeViewComponent;
  subscription: Subscription;

  @Input() isManageMode: boolean = false;
  @Output() notifyDoneClick: EventEmitter<void> = new EventEmitter();
  @ViewChild('tabPanel') tabPanel: AddFittingTabComponent;

  constructor(private cdr: ChangeDetectorRef,
    @Inject(ADD_FITTING_MODE_FACADE_TOKEN) public facade: IAddFittingModeFacade) { }

  ngOnInit(): void {
    window.addEventListener('storage', this.handleStorageEvent.bind(this));
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', this.handleStorageEvent.bind(this));
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  handleStorageEvent(event: StorageEvent): void {
    if (event.key != GlobalConstants.ADD_TO_SYSTEM_ALERT) {
      return;
    }

    if (event.newValue === '') {
      return;
    }

    this.warningMessage = JSON.parse(event.newValue);
    this.cdr.detectChanges();
  }

  onDismissClick() {
    this.warningMessage = '';
  }

  onDoneClick() {
    this.notifyDoneClick.emit();
  }

  onShowInEnclosingFolder(item: Item): void {
    this.switchTab();
    this.subscription = this.getTreeViewInstance();
    let parentItem = this.getParentFolder(item)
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
    const selectedItem = item.items.find(x => x.text.toLocaleLowerCase() === name);
    this.fittingTreeView.onItemClick(selectedItem);
    this.fittingTreeView.treeView.instance.selectItem(selectedItem);
    return selectedItem;
  }
}
