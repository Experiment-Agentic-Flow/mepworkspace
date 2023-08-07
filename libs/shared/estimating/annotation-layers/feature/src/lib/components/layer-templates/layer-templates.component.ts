import { Component, ViewChild } from '@angular/core';
import { getMockedLayerTemplates, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { LayerTemplatesGridConfig } from './configuration/layer-templates.grid.config';

@Component({
  selector: 'mep-layer-templates',
  templateUrl: './layer-templates.component.html',
  styleUrls: ['./layer-templates.component.scss'],
})
export class LayerTemplatesComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  layerTemplates: LayerTemplate[];
  gridOptions: MEPGridOptions;
  toolbarItems: MEPToolbarItem[];

  constructor(private translocoService: TranslocoService, private layerGridConfig: LayerTemplatesGridConfig) {
    this.layerTemplates = getMockedLayerTemplates();
    this.configureGridOptions();
  }

  private configureGridOptions() {
    this.gridOptions = this.layerGridConfig.getGridOptions();
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`layersFeature.layerTemplates.search`),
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
        text: this.translocoService.translate(`layersFeature.layerTemplates.newTemplate`),
        itemClicked: () => {},
      },
    ];
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.dataSource = this.layerTemplates;
    this.mepGrid?.dxGrid?.instance.refresh();
  }

  onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const searchPanelIndex = items.findIndex((item) => item.name === 'searchPanel');
    items[searchPanelIndex].location = 'before';
    items.unshift(items.splice(searchPanelIndex, 1)[0]);
  }
}
