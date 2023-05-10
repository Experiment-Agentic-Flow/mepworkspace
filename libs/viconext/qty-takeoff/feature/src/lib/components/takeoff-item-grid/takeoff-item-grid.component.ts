import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import defaultItemTypes from '../../assets/default-data/item-types.json';
import { ItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  mockTakeoffItems: { id: string; itemDescription: string; itemType: string }[];
  itemTypes: ItemType[];
  
  @Output() addTakeoff = new EventEmitter();
  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService
  ) {
    defaultItemTypes.map(
      (itemType) => (itemType.name = this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${itemType.name}`))
    );

    this.itemTypes = defaultItemTypes;
    this.mockTakeoffItems = mockTakeoffItems;
  }

  ngOnInit(): void {
    this.setUpGridOptions();
  }

  loadCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return this.itemTypes;
    }
  };

  setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.disabled = false;
    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.loadCellLookupData,
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('qtyTakeoffFeature.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.addTakeoff.emit(),
      },
    ];
    this.gridOptions.dataSource = this.mockTakeoffItems;
    this.gridOptions.trimValues = true;
    this.gridOptions.toolbarOptions.visible = true;
  }
}
