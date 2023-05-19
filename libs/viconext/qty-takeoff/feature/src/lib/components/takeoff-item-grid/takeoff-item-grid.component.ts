import { Component, OnInit } from '@angular/core';
import { MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import defaultItemTypes from '../../assets/default-data/item-types.json';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit {
  gridOptions: MEPGridOptions;
  mockTakeoffItems: { id: string; itemDescription: string; itemType: string }[];
  itemTypes: { id: string; name: string }[];

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService
  ) {
    defaultItemTypes.map(
      (itemType) => (itemType.name = this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${itemType.name}`))
    );

    this.itemTypes = defaultItemTypes;
    
    mockTakeoffItems.forEach(mockItem => {
      mockItem['length'] = 100;
      mockItem['count'] = 10;
      mockItem['width'] = 5;
      mockItem['height'] = 25;
      mockItem['netVolume'] = 50;
      mockItem['grossVolume'] = 50;
      mockItem['bottomSurfacingArea'] = 50;      
    })

    this.mockTakeoffItems = [...mockTakeoffItems];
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
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.disabled = false;
    this.gridOptions.allowColumnResizing = false ;
    this.gridOptions.extensionMethods = createExtensionMethods({
      loadCellLookupData: this.loadCellLookupData,
    });

    this.gridOptions.dataSource = this.mockTakeoffItems;
    this.gridOptions.trimValues = true;
  }
}
