import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ModelGridConfig } from './configuration/model-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { Router } from '@angular/router';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { filter, takeUntil } from 'rxjs/operators';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-model-grid',
  templateUrl: './model-grid.component.html',
  styleUrls: ['./model-grid.component.scss'],
})
export class ModelGridComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  selectAll = false;
  models: Model3D[];
  private readonly addModelsButtonId = 'add-models-button';
  private readonly deleteModelsButtonId = 'delete-models-button';
  isAddModelsModalVisible = false;
  isSelectItemTypesModalVisible = false;
  disableDeleteModelsButton$ = new BehaviorSubject(true);
  private unsubscribe$ = new Subject<void>();
  isSpinnerVisible$: Observable<boolean> = of(false);
  selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  };
  selectedItemTypes: string[] = [];
  constructor(
    private newModelListGridConfig: ModelGridConfig,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade,
    private router: Router,
    private dialogService: MepDialogService,
    private toastService: MepToastService
  ) {
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = this.modelsFacade.model3DTakeoffItemsAdding$;
    this.modelsFacade.models$.subscribe((models) => {
      this.models = models.map((model) => {
        model = { ...model };
        return model;
      });
      this.gridOptions.dataSource = this.models;
    });
    this.modelsFacade.model3DTakeoffItemsAdded$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((model3DTakeoffItemsAdded) => model3DTakeoffItemsAdded !== undefined)
      )
      .subscribe((model3DTakeoffItemsAdded) => {
        model3DTakeoffItemsAdded
          ? this.toastService.success(
              this.translocoService.translate(`${featureScopeName}.newModelList.addModelTakeoffItemsCompleted`)
            )
          : this.toastService.error(
              this.translocoService.translate(`${featureScopeName}.newModelList.addModelTakeoffItemsFailed`)
            );
      });
  }

  ngAfterViewInit(): void {}
  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
  private configureGridOptions() {
    this.gridOptions = this.newModelListGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: '', //to add the respective img
      title: this.translocoService.translate(`${featureScopeName}.noModelList.title`),
      message: this.translocoService.translate(`${featureScopeName}.noModelList.message`),
      showOnlyOnInitialLoad: false,
    };
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.selection.contextMenuItems = [
      {
        text: this.translocoService.translate(`${featureScopeName}.newModelList.selectContextMenu.all`),
        menuType: 'all',
      },
    ];
    this.gridOptions.selection.menuItemClick = (e) => this.onMenuItemClick(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;

    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: this.deleteModelsButtonId,
        disableItem$: this.disableDeleteModelsButton$,
        tooltipText: this.translocoService.translate(`${featureScopeName}.newModelList.delete`),
        itemClicked: (_) => this.deleteModels(),
      },
      {
        ...defaultCreateToolbarItem,
        id: this.addModelsButtonId,
        text: this.translocoService.translate(`${featureScopeName}.newModelList.addModel`),
        itemClicked: () => this.toggleAddModelModal(),
      },
    ];

    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
  }

  toggleAddModelModal() {
    this.isAddModelsModalVisible = !this.isAddModelsModalVisible;
  }

  toggleSelectItemTypesModal() {
    this.isSelectItemTypesModalVisible = !this.isSelectItemTypesModalVisible;
  }

  continueToAddItemTypes(selectedModelDetails: {
    allFilesPromises: Promise<{
      blob: Blob;
      fileName: string;
      connectFileId: string;
    }>[];
    selectedEstimateId: string;
    selectedProjectId: string;
    selectedCustomerId: string;
  }) {
    this.toggleAddModelModal();
    this.toggleSelectItemTypesModal();
    this.selectedModelDetails = selectedModelDetails;
  }

  addModel(selectedItemTypes: string[]) {
    this.toggleSelectItemTypesModal();
    this.selectedItemTypes = selectedItemTypes;
    Promise.all(this.selectedModelDetails.allFilesPromises)
      .then((files) => {
        if (files.length > 0) {
          files.forEach((file) => {
            let base64data: string;
            const fileReader = new FileReader();
            fileReader.readAsDataURL(file.blob);
            fileReader.onloadend = () => {
              base64data = fileReader.result as string;
              const model: Model3D = {
                id: Guid.create().toString(),
                connectFileId: file.connectFileId,
                name: file.fileName,
                thumbnailPath: base64data,
                status: '0',
                createdDate: new Date().toUTCString(),
                estimateId: this.selectedModelDetails.selectedEstimateId,
                projectId: this.selectedModelDetails.selectedProjectId,
                customerId: this.selectedModelDetails.selectedCustomerId,
                itemTypes: this.selectedItemTypes,
              };
              this.modelsFacade.addModel(model);
            };
          });
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    let updatedModel = event.oldData;
    if (updatePropertyName === 'name') {
      updatedModel.name = event.newData[updatePropertyName];
    } else if (updatePropertyName === 'status') {
      updatedModel.status = event.newData[updatePropertyName];
    }
    this.modelsFacade.updateModel(updatedModel);
  };

  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component }: any) {
    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }

    this.disableDeleteModelsButton$.next(this.selectAll === false);

    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };
  }

  //Emits when a context menu item next to the header checkbox is selected
  onMenuItemClick({ itemData: { menuType } }: any): void {
    if (this.mepGrid === undefined || this.mepGrid.dxGrid === undefined) {
      return;
    }

    const grid = this.mepGrid.dxGrid.instance;
    switch (menuType) {
      case 'all': {
        this.selectAll = true;
        grid.selectAll();
        break;
      }
    }
    //Doing this just to kick off the change detection.
    this.gridOptions = { ...this.gridOptions, selection: { ...this.gridOptions.selection, selectAll: this.selectAll } };
  }

  onCellClick(e: any) {
    if (e.rowType === 'data' && e.column.dataField === 'thumbnailPath') {
      const model: Model3D = e.data;
      this.modelsFacade.selectedModel(model.connectFileId);
      this.router.navigate(['/quantity-takeoff/' + model.connectFileId]);
    }
  }

  deleteModels() {
    const selectedModels = this.mepGrid.dxGrid?.instance?.getSelectedRowsData() as Model3D[];
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        selectedModels.forEach((selectedModel) => {
          this.modelsFacade.deleteModel(selectedModel);
        });
        this.mepGrid.dxGrid?.instance?.deselectAll();
      }
    });
  }
}
