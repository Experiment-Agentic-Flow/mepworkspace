import { Component, OnDestroy, ViewChild } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { map, skip, take, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { scopeName } from '../../transloco.scope';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

@Component({
  selector: 'mep-layer-templates',
  templateUrl: './layer-templates.component.html',
  styleUrls: ['./layer-templates.component.scss'],
})
export class LayerTemplatesComponent implements OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  userId: string;
  createEditPopupTitle: string;
  createEditLayerTemplateDialogOpenState$ = this.layersFacade.isSaveTemplateDialogOpen$;
  layerTemplate: LayerTemplate;
  private unsubscribe$ = new Subject();
  private selectedRowsBehaviorSubject = new BehaviorSubject<LayerTemplate[]>([]);

  constructor(
    private layersFacade: LayersFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private layerGridConfig: LayerTemplatesGridConfig
  ) {
    this.configureGridOptions();

    this.stateService.userId$
      .pipe(
        take(1),
        tap((userId) => (this.userId = userId)),
        map((userId) => `layer-templates-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));
  }

  private configureGridOptions() {
    this.gridOptions = this.layerGridConfig.getGridOptions();
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`${scopeName}.layerTemplates.search`),
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'layer-templates-list-delete-button',
        disableItem$: of(false),
        tooltipText: this.translocoService.translate('deleteButton'),
        itemClicked: (_) => {},
      },
      {
        ...defaultEditToolbarItem,
        id: 'layer-templates-list-edit-button',
        disableItem$: this.selectedRowsBehaviorSubject.pipe(map((rows) => !(rows.length > 0))),
        tooltipText: this.translocoService.translate('edit'),
        itemClicked: () => {
          this.editLayerTemplate();
        },
      },
      {
        ...defaultCreateToolbarItem,
        id: 'add-layer-template-button',
        text: this.translocoService.translate(`${scopeName}.layerTemplates.newTemplate`),
        itemClicked: () => {
          this.createLayerTemplate();
        },
      },
    ];
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onSelectionChanged = (event) => {
      this.selectedRowsBehaviorSubject.next(event.selectedRowsData || []);
    };

    this.layersFacade.layerTemplates$.pipe(takeUntil(this.unsubscribe$)).subscribe((layerTemplates) => {
      this.gridOptions.dataSource = layerTemplates;
    });
  }

  private createLayerTemplate() {
    this.layerTemplate = null;
    this.createEditPopupTitle = this.translocoService.translate(`${scopeName}.layerTemplates.newLayerTemplate`);
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  private editLayerTemplate() {
    this.layerTemplate = this.mepGrid.dxGrid.selectedRowKeys[0];
    this.createEditPopupTitle = this.translocoService.translate(`${scopeName}.layerTemplates.editLayerTemplate`);

    //load layer nodes for selected layer template
    if (!Array.isArray(this.layerTemplate.layers) || !(this.layerTemplate.layers.length > 0)) {
      this.layersFacade.layerTemplates$
        .pipe(takeUntil(this.unsubscribe$), skip(1), take(1))
        .subscribe((layerTemplates) => {
          const layerTemplate = layerTemplates.find((t) => t.id === this.layerTemplate.id);
          this.layerTemplate = layerTemplate;
          this.layersFacade.toggleSaveLayerTemplateDialog();
        });

      this.layersFacade.loadLayerTemplateLayerNodes(this.layerTemplate.id);
    } else {
      this.layersFacade.toggleSaveLayerTemplateDialog();
    }
  }

  private onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const searchPanelIndex = items.findIndex((item) => item.name === 'searchPanel');
    items[searchPanelIndex].location = 'before';
    items.unshift(items.splice(searchPanelIndex, 1)[0]);
  }

  onCreateLayerTemplateCanceled() {
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
