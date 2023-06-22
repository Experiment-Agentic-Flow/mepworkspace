import { Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ModelGridConfig } from './configuration/model-grid.config';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
@Component({
  selector: 'mep-model-grid',
  templateUrl: './model-grid.component.html',
  styleUrls: ['./model-grid.component.scss'],
})
export class ModelGridComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  selectAll = false;

  constructor(
    private newModelsListGridConfig: ModelGridConfig,
    private translocoService: TranslocoService,
    private modelsFacade: ModelsFacade
  ) {
    this.configureGridOptions();
  }

  ngOnInit(): void {
    this.modelsFacade.allModels$.subscribe((models) => {
      this.gridOptions.dataSource = models;
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.newModelsListGridConfig.getGridOptions();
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
      imageSrc: 'assets/estimation/images/no-overlays.svg',
      title: this.translocoService.translate(`${featureScopeName}.noModelList.title`),
      message: this.translocoService.translate(`${featureScopeName}.noModelList.message`),
      showOnlyOnInitialLoad: false,
    };
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
  }
}
