import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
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
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { GaugesGridColumnDefinition } from './configuration/gauges-grid-column-definition';
import { GaugesGridConfig } from './configuration/gauges-grid-config';

@Component({
  selector: 'mep-csui-materials',
  templateUrl: './materials.component.html',
  styleUrls: ['./materials.component.scss'],
  providers: [GaugesGridConfig, GaugesGridColumnDefinition]
})
export class MaterialsComponent implements OnInit, OnDestroy {
  @ViewChild('editDialog') dialog: DxPopupComponent;
  @ViewChild('mepTree', { static: false }) mepTree: MepTreeComponent;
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
  isGaugesGridVisible$ = new BehaviorSubject(false);
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  constructor(
    private readonly hvacSpecificationsFacade: HvacSpecificationsFacade,
    private readonly translocoService: TranslocoService,
    private gridConfig: GaugesGridConfig
  ) {}

  ngOnInit(): void {
    this.hvacSpecificationsFacade.setSelectedMaterial(undefined);
    this.isSpinnerVisible = true;

    this.hvacSpecificationsFacade.selectedShopId$.pipe(take(1)).subscribe((shopId) => {
      this.hvacSpecificationsFacade.loadMetals(shopId);
    });

    this.hvacSpecificationsFacade.metals$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacSpecificationsFacade.selectedMaterialId$))
      .subscribe(([metals, selectedMaterialId]) => {
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.metals$', 'selectedMaterialId:', 
          selectedMaterialId); // TODO remove logging

        this.isSpinnerVisible = false;

        if (metals) {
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

      this.hvacSpecificationsFacade.selectedMaterialId$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((selectedMaterialId) => {
          console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.selectedMaterialId$', 'selectedMaterialId:', 
            selectedMaterialId); // TODO remove logging

          this.clearGaugesDataSource();
      });

    this.hvacSpecificationsFacade.gauges$
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacSpecificationsFacade.selectedMaterialId$))
      .subscribe(([gauges, selectedMaterialId]) => {
        console.log(new Date().toLocaleTimeString(), 'MaterialsComponent:', 'ngOnInit', 'hvacSpecificationsFacade.gauges$', 'selectedMaterialId:', 
          selectedMaterialId, 'this.selectedMaterialItem: ', this.selectedMaterialItem, 'gauges:', gauges); // TODO remove logging

        this.isSpinnerVisible = false;

        if (selectedMaterialId && this.selectedMaterialItem) {
          if (gauges?.length > 0) {
            this.gridOptions.dataSource = gauges.sort((a, b) => a.gaugeNumber.localeCompare(b.gaugeNumber)); //TODO sort
            this.isGaugesGridVisible$.next(true);
          }
        }
      });

    this.setToolbarItems();
    this.setupGridOptions();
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
      console.log('MaterialsComponent', 'onItemClick', 'this.selectedMaterialItem: ', this.selectedMaterialItem, 'event.itemData:', event.itemData);
      if (this.selectedMaterialItem?.metalId === event.itemData.metalId) {
        // Same item selected, nothing to do
        return;
      }
      this.selectedMaterialItem = event.itemData;
      this.hvacSpecificationsFacade.setSelectedMaterial(this.selectedMaterialItem.metalId);
      this.isEditDisabled$.next(false);
      this.isSpinnerVisible = true;
    });
  }

  public setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions['editing'].mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions['scrolling'].showScrollbar = 'onHover';
    this.gridOptions.dataSource = null;
    this.gridOptions.showBorders = true;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.showRowLines = true;
  }

  private clearGaugesDataSource() {
    this.isGaugesGridVisible$.next(false);
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
    }
  }

  ngOnDestroy(): void {
    this.hvacSpecificationsFacade.setSelectedMaterial(undefined);
    this.unsubscribe$.next();
  }
}
