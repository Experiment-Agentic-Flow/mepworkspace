import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Metal, UpdateMetalRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  createToolbarItem,
  defaultCustomHtmlToolbarItem,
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
  selector: 'mep-hvac-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss']
})
export class MaterialsComponent implements OnInit, OnDestroy {
  @ViewChild('editDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree') mepTree: MepTreeComponent;
  @ViewChild('selectMaterial', { static: true }) selectMaterial: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject();
  // update this to include non-metal materials as necessary
  materialsDataSource: Metal[];
  dialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible = false;
  selectedMaterialItem = undefined;
  treeView: dxTreeView;
  isEditDisabled$ = new BehaviorSubject(true);
  breadcrumbs: Breadcrumb[] = [];

  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.hvacStandardsFacade.setSelectedMaterial(undefined);
    this.isSpinnerVisible = true;

    this.hvacStandardsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacStandardsFacade.loadMetals(shopId);
    });

    this.hvacStandardsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedMaterialId$))
      .subscribe(([metals, selectedMaterialId]) => {
        if (metals) {
          this.isSpinnerVisible = false;

          this.materialsDataSource = metals.sort((a, b) => a.name.localeCompare(b.name));
          if (selectedMaterialId && this.selectedMaterialItem) {
            this.selectedMaterialItem.name = metals.find((m) => m.metalId == this.selectedMaterialItem.metalId).name;
            // TreeView doesn't show the existing selected record without this timeout
            setTimeout(() => {
              this.mepTree.treeView.instance.selectItem(selectedMaterialId);
            });
          }
        }
      });

    this.setupBreadcrumbs();
    this.setToolbarItems();
  }

  setupBreadcrumbs() {
    this.breadcrumbs.push({
      id: 'landingPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.landing'),
      path: '/'
    });
    this.breadcrumbs.push({
      id: 'materialsPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.materials'),
      path: '/materials'
    });
  }

  setToolbarItems(): void {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.selectMaterial,
        disableItem$: of(false),
        location: 'before',
        hideItem$: of(false),
        id: 'selectMaterial',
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

  openEditDialog(): void {
    this.dialogParameters = {
      action: 'edit',
      input: this.selectedMaterialItem.name,
      title: this.translocoService.translate('hvacStandards.materials.editMaterialDialog.editMaterial'),
      label: this.translocoService.translate('hvacStandards.materials.editMaterialDialog.materialName'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.dialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      maxLength: 50,
      list$: this.getMetalsForUniqueNameCheck(),
      duplicateNameErrorMessage: this.translocoService.translate(
        'hvacStandards.materials.editMaterialDialog.duplicateNameMessage'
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

  dialogCallback(metalName: string): void {
    this.editMetal(metalName.trim());
    this.dialogHide();
  }

  dialogHide(): void {
    this.dialog.instance.hide();
  }

  onDialogHidden(): void {
    this.dialogParameters.input = null;
  }

  getMetalsForUniqueNameCheck(): Observable<Metal[]> {
    return this.hvacStandardsFacade.metals$.pipe(
      map((metals) => metals.filter((metal) => metal.metalId !== this.selectedMaterialItem.metalId))
    );
  }

  editMetal(metalName: string): void {
    const metalReplaceRequest = { name: metalName } as UpdateMetalRequest;
    this.hvacStandardsFacade.editMetal(this.selectedMaterialItem.metalId, metalReplaceRequest);
  }

  getEditItemTooltip(): string {
    return this.translocoService.translate('hvacStandards.materials.editMaterialTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      if (this.selectedMaterialItem?.metalId === event.itemData.metalId) {
        // Same item selected, nothing to do
        return;
      }
      this.selectedMaterialItem = event.itemData;
      this.hvacStandardsFacade.setSelectedMaterial(this.selectedMaterialItem.metalId);
      this.isEditDisabled$.next(false);
    });
  }

  ngOnDestroy(): void {
    this.hvacStandardsFacade.setSelectedMaterial(undefined);
    this.unsubscribe$.next();
  }
}
