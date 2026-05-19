import { AfterViewInit, Component, OnDestroy, OnInit, Signal, signal, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ModelGridConfig } from './configuration/model-grid.config';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ModelsFacade, ModelsOrchestratorFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, Update3DModelRequest, UpdateModelVersionFieldRequest, Model3DWithVersionsExpansionState } from '@hcworkspace/livecount/models/model';
import { Router } from '@angular/router';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { BehaviorSubject, Subject } from 'rxjs';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { filter, take, takeUntil } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ModelActionsService } from '../../services/model-actions.service';

@Component({
  selector: 'mep-model-grid',
  templateUrl: './model-grid.component.html',
  styleUrls: ['./model-grid.component.scss'],
  standalone: false,
})
export class ModelGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  selectAll = false;
  models: Model3DWithVersionsExpansionState[];
  private readonly addModelsButtonId = 'add-models-button';
  private readonly deleteModelsButtonId = 'delete-models-button';
  private readonly activeVersionPropertyName = 'activeVersion';
  isAddNewVersion = false;
  selectedModelForVersioning: Model3D;
  isUpdateVersionDialogVisible = signal(false);
  disableDeleteModelsButton$ = new BehaviorSubject(true);
  private unsubscribe$ = new Subject<void>();
  isModelsOperationInProgress: Signal<boolean>;
  selectedEstimateId: string;
  isHubConnected: boolean;
  isManageModalVisible = false;
  expandedRows: string[] = [];

  constructor(
    private newModelListGridConfig: ModelGridConfig,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade,
    private router: Router,
    private dialogService: MepDialogService,
    private toastService: MepToastService,
    private estimatesApi: EstimatesApi,
    private modelsOrchestratorFacade: ModelsOrchestratorFacade,
    private modelActionsService: ModelActionsService
  ) {
    this.configureGridOptions();
    this.modelsOrchestratorFacade.resetHubConnection();
    this.modelsOrchestratorFacade.isHubConnected$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isHubConnected) => isHubConnected !== undefined)
      )
      .subscribe((isHubConnected) => {
        this.isHubConnected = isHubConnected;
      });
  }

  ngOnInit(): void {
    this.isModelsOperationInProgress = this.modelsFacade.isModelsOperationInProgress;

    // Subscribe to add version button clicks from version cell template
    this.modelActionsService.addVersionClicked$.pipe(takeUntil(this.unsubscribe$)).subscribe((model) => {
      this.onAddNewVersion(model);
    });

    // Subscribe to update version button clicks from version cell template
    this.modelActionsService.updateVersionClicked$.pipe(takeUntil(this.unsubscribe$)).subscribe((model) => {
      this.selectedModelForVersioning = model;
      this.isUpdateVersionDialogVisible.set(true);

      // Ensure SignalR hub is connected for real-time conversion progress
      if (!this.isHubConnected) {
        this.modelsFacade.addModelsButtonClicked();
      }
    });

    // Get the selected estimate ID
    this.estimatesApi.selectedEstimateId$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });

    // Handle models data with proper memory management
    this.modelsFacade.models$.pipe(takeUntil(this.unsubscribe$)).subscribe((models) => {
      // Create a new array reference with immutable copies of each model and add expansion state tracking
      this.models =
        models?.map((model) => ({
          ...model,
          activeVersion: { ...model.activeVersion }, // Deep copy activeVersion
          isVersionsRowExpanded: this.expandedRows.includes(model.id),
        } as Model3DWithVersionsExpansionState)) ?? [];

      // Update grid data source
      this.gridOptions.dataSource = this.models;
    });

    // Handle model takeoff items added status
    this.modelsFacade.model3DTakeoffItemsAdded$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((status) => status !== undefined)
      )
      .subscribe((success) => {
        // Show appropriate toast message
        if (success) {
          this.toastService.success(
            this.translocoService.translate(`${featureScopeName}.newModelList.addModelSuccessMessage`)
          );
        } else {
          this.toastService.error(
            this.translocoService.translate(`${featureScopeName}.newModelList.addModelFailureMessage`)
          );
        }

        // Reset status
        this.modelsFacade.resetModel3DTakeoffItemsAdded();
      });
  }

  ngAfterViewInit(): void {}
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.modelsOrchestratorFacade.disconnectHub();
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
    this.gridOptions.masterDetail = {
      enabled: false,
      template: 'previousVersionsTemplate',
    };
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
        itemClicked: () => this.onAddNewModel(),
      },
    ];

    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
  }

  onAddNewModel(): void {
    this.isManageModalVisible = true;
    this.isAddNewVersion = false;
    if (!this.isHubConnected) {
      this.modelsFacade.addModelsButtonClicked();
    }
  }

  onAddNewVersion(model: Model3D): void {
    this.isManageModalVisible = true;
    this.isAddNewVersion = true;
    this.selectedModelForVersioning = model;
    if (!this.isHubConnected) {
      this.modelsFacade.addModelsButtonClicked();
    }
  }

  onManageModelClose(): void {
    this.isManageModalVisible = false;
    this.isAddNewVersion = false;
    this.selectedModelForVersioning = null;
  }

  onUpdateVersionConfirm(): void {
    const model = this.selectedModelForVersioning;

    const newest = model.newestAvailableVersion;

    this.modelsFacade.addModelVersion({
      modelId: model.id,
      connectFileId: newest.id,
      versionId: newest.versionId,
      name: newest.name,
      thumbnailPath: '',
    });

    this.closeUpdateVersionDialog();
  }

  onUpdateVersionChange(): void {
    const model = this.selectedModelForVersioning;

    this.onAddNewVersion(model);
    this.closeUpdateVersionDialog();
  }

  closeUpdateVersionDialog(): void {
    this.isUpdateVersionDialogVisible.set(false);
  }

  onRowUpdating = (event: any): void => {
    const [propertyName, updatedValue] = this.getUpdatedProperty(event.newData);
    const modelId = event.key;

    if (propertyName === this.activeVersionPropertyName) {
      this.handleActiveVersionFieldChange(event, modelId, updatedValue);
    } else {
      this.handleDirectModelFieldUpdate(modelId, propertyName, updatedValue);
    }
  };

  private getUpdatedProperty(newData: any): [string, any] {
    const propertyName = Object.keys(newData)[0];
    return [propertyName, newData[propertyName]];
  }

  private handleActiveVersionFieldChange(event: any, modelId: string, updatedValue: any): void {
    const [fieldName, fieldValue] = this.getUpdatedProperty(updatedValue);

    // Validate the updated value - reject null, undefined, or empty strings
    if (fieldValue == null || (typeof fieldValue === 'string' && fieldValue.trim() === '')) {
      event.cancel = true;
      this.mepGrid.dxGrid.instance.cancelEditData();
      // Restore to default value: v{versionNumber}
      const defaultValue = `v${event.oldData.activeVersion.versionNumber}`;

      // Update the model in the data source
      const model = this.models.find((m) => m.id === modelId);
      if (model && model.activeVersion) {
        (model.activeVersion as any)[fieldName] = defaultValue;
      }

      // Refresh the grid to display the updated value
      this.mepGrid.dxGrid.instance.refresh();
    }

    const request: UpdateModelVersionFieldRequest = {
      modelId,
      fieldName,
      updatedValue: String(fieldValue),
      versionNumber: event.oldData.activeVersion.versionNumber,
    };

    this.modelsFacade.updateModelVersionField(request);
  }

  private handleDirectModelFieldUpdate(modelId: string, fieldName: string, updatedValue: any): void {
    const updateRequest: Update3DModelRequest[] = [
      {
        id: modelId,
        fieldName,
        updatedValue,
      },
    ];

    this.modelsFacade.updateModels(updateRequest);
  }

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
    if (e.rowType === 'data' && e.column.dataField === 'activeVersion.thumbnailPath') {
      const model: Model3D = e.data;
      this.modelsFacade.selectedModel(model.activeVersion.connectFileId);
      this.router.navigate(['/quantity-takeoff']);
    } else if (e.rowType === 'data' && e.column.dataField === 'previousVersions') {
      const hasPreviousVersions = e.row.data.versions && e.row.data.versions.length > 0;
      if (hasPreviousVersions) {
        if (e.row.data.isVersionsRowExpanded) {
          // Collapse the row
          e.row.data.isVersionsRowExpanded = false;
          this.expandedRows = this.expandedRows.filter((x) => x !== e.row.data.id);
          e.component.collapseRow(e.row.data.id);
        } else {
          // Expand the row
          e.row.data.isVersionsRowExpanded = true;
          e.component.expandRow(e.row.data.id);
          const selectedRow = e.component.getRowElement(e.row.rowIndex)[0];
          this.expandedRows.push(e.row.data.id);
          selectedRow.classList.add('row-expanded');
        }
      }
    }
  }

  onCellPrepared(e: any) {
    if (!!e.row && e.row.data?.isVersionsRowExpanded === true) {
      const selectedRow = e.component.getRowElement(e.row.rowIndex)?.[0];
      selectedRow?.classList.add('row-expanded');
    }
  }

  deleteModels() {
    const selectedModels = this.mepGrid.dxGrid?.instance?.getSelectedRowsData() as Model3D[];

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${featureScopeName}.newModelList.deleteModel.deleteModelAndTakeoffItems`),
      message: this.translocoService.translate(
        'modelsFeature.newModelList.deleteModel.deleteModelAndTakeoffItemsMessage'
      ),
      primaryButtonText: this.translocoService.translate(
        `${featureScopeName}.newModelList.deleteModel.deleteModelAndTakeoffItems`
      ),
      secondaryButtonText: this.translocoService.translate(`${featureScopeName}.newModelList.cancel`),
      dialogWidth: '480px',
      useInnerHTML: true,
    });

    const deleteDialog = this.dialogService.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        const modelIds = selectedModels.map((model) => model.id);
        this.modelsFacade.deleteModels(modelIds);
        this.mepGrid.dxGrid?.instance?.deselectAll();

        this.modelsFacade.deleteModelsSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
          this.toastService.success(
            this.translocoService.translate(`${featureScopeName}.newModelList.deleteModel.deleteSuccessful`)
          );
        });

        this.modelsFacade.deleteModelsFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
          this.toastService.error(
            this.translocoService.translate(`${featureScopeName}.newModelList.deleteModel.deleteFailed`)
          );
        });
      }
    });
  }
}
