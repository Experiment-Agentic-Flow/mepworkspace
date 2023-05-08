import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Metal, PressureClass, Standard } from '@hcworkspace/shared/hvac/standards/model';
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
import { ManageDialogHandler } from './manage-dialog-handler';

@Component({
  selector: 'mep-hvac-standards',
  templateUrl: './standards.component.html',
  styleUrls: ['./standards.component.scss']
})
export class StandardsComponent implements OnInit, OnDestroy {
  @ViewChild('manageDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree') mepTree: MepTreeComponent;
  @ViewChild('selectStandard', { static: true }) selectStandard: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject();
  standardsDataSource: Standard[];
  metalsDataSource: Metal[];
  dialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible$ = new BehaviorSubject(false);
  selectedStandardItem: Standard = undefined;
  selectedPressureClassItem: PressureClass = undefined;
  treeView: dxTreeView;
  expandedStandards = [];
  isEditDisabled$ = new BehaviorSubject(true);
  isPressureClassSelected$ = new BehaviorSubject(false);
  isDialogVisible$ = new BehaviorSubject(false);
  manageDialogHandler: ManageDialogHandler;
  isAddTreeItemPopoverVisible = false;

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    private dialogService: MepDialogService
  ) {
    this.manageDialogHandler = new ManageDialogHandler(hvacStandardsFacade, translocoService, this.isDialogVisible$, this.isSpinnerVisible$);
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
          this.isSpinnerVisible$.next(false);

          this.standardsDataSource = standards.sort((a, b) => a.name.localeCompare(b.name));
          if (selectedStandardId) {
            this.selectedStandardItem = standards.find((standard) => standard.standardId === selectedStandardId);
            this.isPressureClassSelected$.next(false);
            // stops the refresh of TreeView from flashing
            this.mepTree.treeView.instance.beginUpdate();
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
              this.mepTree.treeView.instance.unselectAll();
              this.mepTree.treeView.instance.selectItem(selectedStandardId);
              if (this.expandedStandards.find(expandedStandardId => expandedStandardId === selectedStandardId)) {
                this.mepTree.treeView.instance.expandItem(selectedStandardId);
              }
              // allows the TreeView to repaint after updates
              this.mepTree.treeView.instance.endUpdate();

              this.isEditDisabled$.next(false);
            });
          }
        }
      });

    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedPressureClassId) => {
        if (selectedPressureClassId) {
          this.isSpinnerVisible$.next(false);
          this.isEditDisabled$.next(true); // temporary until editing/deleting is implemented
          this.isPressureClassSelected$.next(true);
        }
        else {
          this.isPressureClassSelected$.next(false);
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
        disableItem$: this.isEditDisabled$,
        id: 'deleteStandard',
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
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          // Show/Hide the add item popover menu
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

        this.expandedStandards = this.expandedStandards.filter(expandedStandardId => expandedStandardId !== standardId);
        this.hvacStandardsFacade.deleteStandard(standardId);
        this.selectedStandardItem = undefined;
        this.isEditDisabled$.next(true);
        this.standardsDataSource = [...this.standardsDataSource.filter(standard => standard.standardId !== standardId)];
      }
    });
  }

  openEditStandardDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createEditStandardDialog(this.selectedStandardItem);
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openAddStandardDialog(): void {
    this.dialogParameters = this.manageDialogHandler.createAddStandardDialog();
    this.isDialogVisible$.next(true);
    this.dialog.instance.show();
  }

  openAddPressureDialog(): void {
    //TODO - to implement
  }

  private getEditItemTooltip(): string {
    // TODO - tooltips are inconsistent, since the edit action can act on pressure classes as well. Other tooltips were not defined because of this
    return this.translocoService.translate('hvacStandards.standards.editStandardTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
    });
    // if it doesn't have a pressureClassId, it's a standard
    if (!event.itemData.pressureClassId) {
      if (this.selectedStandardItem?.standardId === event.itemData.standardId && !this.selectedPressureClassItem) {
        // Same item selected, nothing to do
        return;
      }
      this.mepTree.treeView.instance.expandItem(event.itemData.standardId);
      this.selectedStandardItem = event.itemData;
      this.hvacStandardsFacade.loadStandard(event.itemData.standardId);
      this.hvacStandardsFacade.setSelectedStandard(event.itemData.standardId);
      this.hvacStandardsFacade.setSelectedPressureClass(undefined);
      this.selectedPressureClassItem = null;
    }
    // if it has a pressureClassId, it's a pressure class
    else if (event.itemData.pressureClassId) {
      if (this.selectedPressureClassItem?.pressureClassId === event.itemData.pressureClassId) {
        // Same item selected, nothing to do
        return;
      }
      this.selectedPressureClassItem = event.itemData;
      this.hvacStandardsFacade.setSelectedStandard(event.node.parent.key);
      this.hvacStandardsFacade.loadPressureClass(event.itemData.pressureClassId);
      this.hvacStandardsFacade.setSelectedPressureClass(event.itemData.pressureClassId);
    }
  }

  onItemCollapsed(event): void {
    this.expandedStandards = this.expandedStandards.filter(expandedStandardId => expandedStandardId !== event.node.key);
  }

  onItemExpanded(event): void {
    if (!this.expandedStandards.includes(event.node.key)) {
      this.expandedStandards.push(event.node.key);
    }
  }

  ngOnDestroy(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.unsubscribe$.next();
    this.manageDialogHandler.unsubscribe$.next();
  }
}
