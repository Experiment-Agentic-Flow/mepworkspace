import { Component, OnDestroy, ViewChild } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { EventInfo } from 'devextreme/events';
import dxDataGrid, { SelectionChangedInfo } from 'devextreme/ui/data_grid';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, take, takeUntil, tap } from 'rxjs/operators';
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
  private unsubscribe$ = new Subject();
  private selectedLayerTemplate: LayerTemplate;
  private disableDeleteButton$ = new BehaviorSubject<boolean>(true);

  constructor(
    private dialogService: MepDialogService,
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
        disableItem$: this.disableDeleteButton$,
        tooltipText: this.translocoService.translate(`${scopeName}.layerTemplatesToolbar.deleteButton`),
        itemClicked: () => this.onDeleteLayerTemplate(),
      },
      {
        ...defaultEditToolbarItem,
        id: 'layer-templates-list-edit-button',
        tooltipText: this.translocoService.translate(`${scopeName}.layerTemplatesToolbar.editButton`),
        itemClicked: () => {},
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
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);

    this.layersFacade.layerTemplates$.pipe(takeUntil(this.unsubscribe$)).subscribe((layerTemplates) => {
      this.gridOptions.dataSource = layerTemplates;
    });
  }

  private onSelectionChanged(event: EventInfo<dxDataGrid> & SelectionChangedInfo) {
    this.selectedLayerTemplate = event.selectedRowsData[0];

    event.selectedRowsData[0] ? this.disableDeleteButton$.next(false) : this.disableDeleteButton$.next(true);
  }

  private createLayerTemplate() {
    this.createEditPopupTitle = this.translocoService.translate(`${scopeName}.layerTemplates.newLayerTemplate`);
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  private onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const searchPanelIndex = items.findIndex((item) => item.name === 'searchPanel');
    items[searchPanelIndex].location = 'before';
    items.unshift(items.splice(searchPanelIndex, 1)[0]);
  }

  onCreateStyleCanceled() {
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  private onDeleteLayerTemplate() {
    const deleteDialog = this.dialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed && this.selectedLayerTemplate) {
        this.layersFacade.deleteLayerTemplate(this.selectedLayerTemplate.id);
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
