import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Standard, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject, Observable, BehaviorSubject } from 'rxjs';
import { map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent } from 'devextreme-angular';
import { MepTreeComponent } from '@hcworkspace/shared/user-interface/mep-tree';
import dxTreeView from 'devextreme/ui/tree_view';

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
  dialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible = false;
  selectedStandardItem = undefined;
  treeView: dxTreeView;
  expandedStandards = [];
  isEditDisabled$ = new BehaviorSubject(true);
  isPressureClassSelected$ = new BehaviorSubject(false);

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    private dialogService: MepDialogService
    ) {}

  ngOnInit(): void {
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.isSpinnerVisible = true;

    this.hvacStandardsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacStandardsFacade.loadStandards(shopId);
    });

    this.hvacStandardsFacade.standards$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedStandardId$))
      .subscribe(([standards, selectedStandardId]) => {
        if (standards) {
          this.isSpinnerVisible = false;

          this.standardsDataSource = standards.sort((a, b) => a.name.localeCompare(b.name));
          if (selectedStandardId && this.selectedStandardItem) {
            this.selectedStandardItem.name = standards.find((m) => m.standardId == this.selectedStandardItem.standardId).name;
            // stops the refresh of TreeView from flashing
            this.mepTree.treeView.instance.beginUpdate();
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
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
          this.openEditDialog();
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

  openEditDialog(): void {
    this.dialogParameters = {
      action: 'edit',
      input: this.selectedStandardItem.name,
      title: this.translocoService.translate('hvacStandards.standards.editStandardDialog.editStandard'),
      label: this.translocoService.translate('hvacStandards.standards.editStandardDialog.standardName'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.dialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      maxLength: 128,
      list$: this.getStandardsForUniqueNameCheck(),
      duplicateNameErrorMessage: this.translocoService.translate(
        'hvacStandards.standards.editStandardDialog.duplicateNameMessage'
      ),
    };
    this.dialog.instance.show();
  }

  isSubmitButtonEnabled(input: string): boolean {
    if (!input) {
      return false;
    }
    return input.trim().length > 0;
  }

  dialogCallback(standardName: string): void {
    this.editStandard(standardName.trim());
    this.dialogHide();
  }

  dialogHide(): void {
    this.dialog.instance.hide();
  }

  onDialogHidden(): void {
    this.dialogParameters.input = null;
  }

  getStandardsForUniqueNameCheck(): Observable<Standard[]> {
    return this.hvacStandardsFacade.standards$.pipe(
      map((standards) => standards.filter((standard) => standard.standardId !== this.selectedStandardItem.standardId))
    );
  }

  editStandard(standardName: string): void {
    const standard = this.standardsDataSource.find(s => s.standardId == this.selectedStandardItem.standardId);
    const standardReplaceRequest = { name: standardName, metalId: standard.metalId, metalName: standard.metalName, pressureClasses: standard.pressureClasses } as UpdateStandardRequest;
    this.hvacStandardsFacade.editStandard(this.selectedStandardItem.standardId, standardReplaceRequest);
  }

  getEditItemTooltip(): string {
    return this.translocoService.translate('hvacStandards.standards.editStandardTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      // if it has a metalId, it's a standard
      if(event.itemData.metalId) {
        if (this.selectedStandardItem?.standardId === event.itemData.standardId) {
          // Same item selected, nothing to do
          return;
        }
        this.mepTree.treeView.instance.expandItem(event.itemData.standardId);
        this.selectedStandardItem = event.itemData;
        this.hvacStandardsFacade.setSelectedMaterial(this.selectedStandardItem.metalId);
        this.hvacStandardsFacade.setSelectedStandard(this.selectedStandardItem.standardId);
        this.hvacStandardsFacade.setSelectedPressureClass(undefined);
        this.isPressureClassSelected$.next(false);
      }
      // if it has a pressureClassId, it's a pressure class
      else if(event.itemData.pressureClassId) {
        if (this.selectedStandardItem?.pressureClassId === event.itemData.pressureClassId) {
          // Same item selected, nothing to do
          return;
        }
        this.selectedStandardItem = event.itemData;
        this.hvacStandardsFacade.setSelectedPressureClass(this.selectedStandardItem.pressureClassId);
        this.isPressureClassSelected$.next(true);
      }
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

  resetStandardState() {
    // removes the expanded/selected state so it does not persist after navigation
    this.standardsDataSource?.forEach((s: any) => {
      delete s.expanded;
      delete s.selected
    });
    this.expandedStandards = [];
    this.hvacStandardsFacade.setSelectedStandard(undefined);
  }

  ngOnDestroy(): void {
    // this.resetStandardState();
    this.hvacStandardsFacade.setSelectedStandard(undefined);
    this.unsubscribe$.next();
  }
}
