import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { HvacSpecificationsFacade } from '@hcworkspace/shared/hvac/specifications/data-access';
import { Gauge, Metal, UpdateMetalRequest } from '@hcworkspace/shared/hvac/specifications/model';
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
import { MaterialDetailsComponent } from '../material-details/material-details.component';

@Component({
  selector: 'mep-csui-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss']
})
export class MaterialsComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('editDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree', { static: false }) mepTree: MepTreeComponent;
  @ViewChild('selectMaterial', { static: true }) selectMaterial: TemplateRef<any>;
  @ViewChild('materialDetails', { static: false, read: MaterialDetailsComponent }) set content(content: MaterialDetailsComponent) {
    console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'materialDetails', 'set content', content); // TODO remove logging

    if(content) { // initially setter gets called with undefined
      this.materialDetailsComponentInstance = content;
    }
  };

  private readonly unsubscribe$ = new Subject();
  // update this to include non-metal materials as necessary
  materialsDataSource: Metal[];
  dialogParameters = undefined;
  toolbarItems = [];
  isSpinnerVisible = false;
  selectedMaterialItem = undefined;
  treeView: dxTreeView;
  isEditDisabled$ = new BehaviorSubject(true);
  materialDetailsComponentInstance: MaterialDetailsComponent;

  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly translocoService: TranslocoService
  ) {}

  ngAfterViewInit(): void {
    console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngAfterViewInit', 'materialDetails', this.materialDetailsComponentInstance); // TODO remove logging
  }

  ngOnInit(): void {
    this.hvacSpecificationsFacade.setSelectedMaterial(undefined);
    console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'before isSpinnerVisible'); // TODO remove logging
    this.isSpinnerVisible = true;

    this.hvacSpecificationsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacSpecificationsFacade.loadMetals(shopId);
    });

    this.hvacSpecificationsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacSpecificationsFacade.selectedMaterialId$))
      .subscribe(([metals, selectedMaterialId]) => {
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.metals$', 'selectedMaterialId:', 
          selectedMaterialId); // TODO remove logging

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

    this.setToolbarItems();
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
      title: this.translocoService.translate('hvacSpecifications.materials.editMaterialDialog.editMaterial'),
      label: this.translocoService.translate('hvacSpecifications.materials.editMaterialDialog.materialName'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('saveButton'),
      submitButtonIsEnabled: this.isSubmitButtonEnabled,
      primaryCallback: this.dialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      maxLength: 50,
      list$: this.getMetalsForUniqueNameCheck(),
      duplicateNameErrorMessage: this.translocoService.translate(
        'hvacSpecifications.materials.editMaterialDialog.duplicateNameMessage'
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
    return this.hvacSpecificationsFacade.metals$.pipe(
      map((metals) => metals.filter((metal) => metal.metalId !== this.selectedMaterialItem.metalId))
    );
  }

  editMetal(metalName: string): void {
    const metalReplaceRequest = { name: metalName } as UpdateMetalRequest;
    this.hvacSpecificationsFacade.editMetal(this.selectedMaterialItem.metalId, metalReplaceRequest);
  }

  getEditItemTooltip(): string {
    return this.translocoService.translate('hvacSpecifications.materials.editMaterialTooltip');
  }

  // officially recommended solution to disallow deselect:
  // https://supportcenter.devexpress.com/ticket/details/t846469/treeview-how-to-prevent-unselect-for-current-selected-item
  onItemClick(event): void {
    setTimeout(() => {
      event.component.unselectAll();
      event.component.selectItem(event.itemData);
      console.log(new Date().toLocaleTimeString(), 'MaterialsComponent', 'onItemClick', 'this.selectedMaterialItem: ', this.selectedMaterialItem, 'event.itemData:', event.itemData); // TODO remove logging
      if (this.selectedMaterialItem?.metalId === event.itemData.metalId) { // TODO - fails if selectedMaterialItem is undefined
        // Same item selected, nothing to do
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent', 'onItemClick', 'Different ids. Returning early');
        return;
      }
      this.selectedMaterialItem = event.itemData;
      this.hvacSpecificationsFacade.setSelectedMaterial(this.selectedMaterialItem.metalId);
      this.isEditDisabled$.next(false);
    });
  }

  ngOnDestroy(): void {
    this.hvacSpecificationsFacade.setSelectedMaterial(undefined);
    this.unsubscribe$.next();
  }
}
