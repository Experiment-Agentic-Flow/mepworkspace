import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Metal, Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  defaultAddToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MepTreeComponent } from '@hcworkspace/shared/user-interface/mep-tree';
import dxTreeView from 'devextreme/ui/tree_view';
import { DialogParametersManager } from './dialog-parameters.manager';

@Component({
  selector: 'mep-hvac-standards',
  templateUrl: './standards.component.html',
  styleUrls: ['./standards.component.scss']
})
export class StandardsComponent implements OnInit, OnDestroy {
  @ViewChild('editDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree') mepTree: MepTreeComponent;
  @ViewChild('selectStandard', { static: true }) selectStandard: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject();
  standardsDataSource: Standard[];
  metalsDataSource: Metal[];
  dialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible$ = new BehaviorSubject(false);
  selectedStandardItem : Standard = undefined;
  treeView: dxTreeView;
  expandedStandards = [];
  isEditDisabled$ = new BehaviorSubject(true);
  isDialogVisible$ = new BehaviorSubject(false);
  dialogParametersManager : DialogParametersManager;
  isAddTreeItemPopoverVisible = false;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
      this.dialogParametersManager = new DialogParametersManager(hvacStandardsFacade, translocoService, this.isDialogVisible$, this.isSpinnerVisible$); // TODO - maybe use DI for simpler UTs
   }

  ngOnInit(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.isSpinnerVisible$.next(true);

    this.hvacStandardsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacStandardsFacade.loadStandards(shopId);
    });

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedStandardId$))
      .subscribe(([standards, selectedStandardId]) => {
        if (standards) {
          console.log('StandardsComponent', 'hvacStandardsFacade.standards$', 'standards', standards, 'selectedStandardId', selectedStandardId); //TODO logging          

          this.isSpinnerVisible$.next(false);

          this.standardsDataSource = standards.sort((a, b) => a.name.localeCompare(b.name));
          if (selectedStandardId) {
            this.selectedStandardItem = standards.find((m) => m.standardId == selectedStandardId);
            // stops the refresh of TreeView from flashing
            this.mepTree.treeView.instance.beginUpdate();
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
              this.mepTree.treeView.instance.unselectAll();
              this.mepTree.treeView.instance.selectItem(selectedStandardId);
              if(this.expandedStandards.find(s => s == selectedStandardId)) {
                this.mepTree.treeView.instance.expandItem(selectedStandardId);
              }
              // allows the TreeView to repaint after updates
              this.mepTree.treeView.instance.endUpdate();
            });
          }
        }
      });

    this.setToolbarItems();
  }

  setToolbarItems(): void {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectStandard,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectStandard',
      }),
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        id: 'deleteEstimate',
        disableItem$: this.isEditDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteStandard(this.selectedStandardItem.standardId);
        },
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: this.isEditDisabled$,
        tooltipText: this.getEditItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          this.openEditStandardDialog();
        },
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        tooltipText: this.getAddItemTooltip(),
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          console.log('StandardsComponent', 'add item clicked'); //TODO logging
          // Show/Hide the add item menu
          this.isAddTreeItemPopoverVisible = !this.isAddTreeItemPopoverVisible;
        },
      }),
    ] as MEPToolbarItem[];
  }

  deleteStandard(standardId): void {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        // reset the state of the standard to be deleted in case of failure
        this.mepTree.treeView.instance.collapseItem(standardId);
        this.mepTree.treeView.instance.unselectItem(standardId);
        
        this.expandedStandards = this.expandedStandards.filter(s => s !== standardId);
        this.hvacStandardsFacade.deleteStandard(standardId);
        this.selectedStandardItem = undefined;
        this.isEditDisabled$.next(true);
        this.standardsDataSource = [...this.standardsDataSource.filter(x => x.standardId !== standardId)];
      }
    });
  }

  openEditStandardDialog(): void {
    this.dialogParameters = this.dialogParametersManager.createEditStandardDialog(this.selectedStandardItem);
    this.isDialogVisible$.next(true); // TODO - maybe move this inside the method? concurrency issues?
    this.dialog.instance.show();
  }

  openAddStandardDialog(): void {
    console.log('StandardsComponent', 'openAddStandardDialog'); //TODO logging

    this.dialogParameters = this.dialogParametersManager.createAddStandardDialog();
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openAddPressureDialog(): void {
    console.log('StandardsComponent', 'openAddPressureDialog'); //TODO logging
  }

  private getEditItemTooltip(): string {
    return this.translocoService.translate('hvacStandards.standards.editStandardTooltip');
  }

  private getAddItemTooltip(): string {
    return this.translocoService.translate('hvacStandards.standards.addTreeItemTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      if (this.selectedStandardItem?.standardId === event.itemData.standardId) {
        // Same item selected, nothing to do
        return;
      }
      this.mepTree.treeView.instance.expandItem(event.itemData.standardId);
      this.selectedStandardItem = event.itemData;
      this.hvacStandardsFacade.setSelectedStandard(this.selectedStandardItem.standardId);
      this.isEditDisabled$.next(false);
    });
  }

  onItemCollapsed(event): void {
    this.expandedStandards = this.expandedStandards.filter(s => s !== event.node.key);
  }

  onItemExpanded(event): void {
    if(!this.expandedStandards.includes(event.node.key)) {
      this.expandedStandards.push(event.node.key);
    }
  }

  ngOnDestroy(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.unsubscribe$.next();
    this.dialogParametersManager.unsubscribe$.next();
  }
}
