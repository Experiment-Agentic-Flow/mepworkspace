import { Component, OnDestroy, ViewChild } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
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
        disableItem$: of(false),
        tooltipText: this.translocoService.translate('edit'),
        itemClicked: (_) => {},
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

    this.layersFacade.layerTemplates$.pipe(takeUntil(this.unsubscribe$)).subscribe((layerTemplates) => {
      this.gridOptions.dataSource = layerTemplates;
    });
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

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
