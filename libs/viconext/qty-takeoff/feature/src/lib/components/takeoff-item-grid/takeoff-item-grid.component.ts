import { Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild, SimpleChanges } from '@angular/core';
import { MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import defaultItemTypes from '../../assets/default-data/item-types.json';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';

@Component({
  selector: 'mep-takeoff-item-grid',
  templateUrl: './takeoff-item-grid.component.html',
  styleUrls: ['./takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit, OnChanges {
  @Input() takeoffItems: QuantityTakeoffItem[] = [];

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  itemTypes: QuantityTakeoffItemType[];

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
    
    // mockTakeoffItems.forEach(mockItem => {
    //   mockItem['length'] = 100;
    //   mockItem['count'] = 10;
    //   mockItem['width'] = 5;
    //   mockItem['height'] = 25;
    //   mockItem['netVolume'] = 50;
    //   mockItem['grossVolume'] = 50;
    //   mockItem['bottomSurfacingArea'] = 50;      
    // })

    this.takeoffItems = [...mockTakeoffItems];
  }

  ngOnInit(): void {
    this.setUpGridOptions();
  }

  ngOnChanges(changes: SimpleChanges) {

    const keys = Object.keys(changes);
    if (keys.includes("takeoffItems")){
      this.refreshGrid();
    }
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
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('qtyTakeoffFeature.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.addTakeoff.emit(),
      },
    ];
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.trimValues = true;
    this.gridOptions.toolbarOptions.visible = true;
  }

  refreshGrid() {
    this.mepGrid.dxGrid?.instance?.refresh();
  }
}
