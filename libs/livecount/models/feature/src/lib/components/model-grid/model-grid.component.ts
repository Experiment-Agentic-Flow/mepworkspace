import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ModelGridConfig } from './configuration/model-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { Router } from '@angular/router';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-model-grid',
  templateUrl: './model-grid.component.html',
  styleUrls: ['./model-grid.component.scss'],
})
export class ModelGridComponent implements OnInit, AfterViewInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  selectAll = false;
  models:  Model3D[];
  private readonly uploadButtonId = 'new-model-list-upload-button';
  private readonly addModelsButtonId = 'add-models-button';
  uploadButtonElement: HTMLElement;
  isAddModelsModalVisible = false;
  
  constructor(
    private newModelListGridConfig: ModelGridConfig,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade,
    private router: Router
  ) {
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.modelsFacade.models$.subscribe((models) => {
      this.models = models.map((model) => {
        model = { ...model };
        return model;
      });
      this.gridOptions.dataSource  = this.models;
    });
  }

  ngAfterViewInit(): void {
    // we can only reference the upload button after mep-grid has registered
    // its toolbar buttons in the AfterViewInit hook (see HON-22687)
    setTimeout(() => {
      this.uploadButtonElement = document.getElementById(this.uploadButtonId);
    });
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
    this.gridOptions.stateStoring.type = 'localStorage';
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: '',//to add the respective img
      title: this.translocoService.translate(`${featureScopeName}.noModelList.title`),
      message: this.translocoService.translate(`${featureScopeName}.noModelList.message`),
      showOnlyOnInitialLoad: false,
    };
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;

    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        id: this.addModelsButtonId,
        text: this.translocoService.translate(`${featureScopeName}.newModelList.addModels`),
        itemClicked: () => this.toggleAddModelModal(),
      },  
    ];

    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
  }

  toggleAddModelModal() {
    this.isAddModelsModalVisible = !this.isAddModelsModalVisible;
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    let updatedModel = event.oldData;
    if (updatePropertyName === 'name') {
      updatedModel.name = event.newData[updatePropertyName];
    }
    else if(updatePropertyName === 'status'){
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
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
    }
    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };
  }
  onCellClick(e: any) {
    if (e.rowType === 'data' && e.column.dataField === 'thumbnailPath') {
      const model: Model3D = e.data;
      this.modelsFacade.selectedModel(model.connectFileId);
      this.router.navigate(['/quantity-takeoff/' + model.connectFileId]);
    }
  }
}
