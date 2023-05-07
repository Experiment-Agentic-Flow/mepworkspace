import { Component, OnInit } from '@angular/core';
import { MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import mockTakeoffItems from '../../assets/mock-data/takeoff-items.json';
import { TranslocoService } from '@ngneat/transloco';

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
    // Temp code
    this.itemTypes = [
      {
        id: '1',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.manual'),
      },
      {
        id: '2',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.beamProfiled'),
      },
      {
        id: '3',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.beamRectangular'),
      },
      {
        id: '4',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.cableTray'),
      },
      {
        id: '5',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.cableTrayFitting'),
      },
      {
        id: '6',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.columnProfiled'),
      },
      {
        id: '7',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.columnRectangular'),
      },
      {
        id: '8',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWall'),
      },
      {
        id: '9',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWallFrame'),
      },
      {
        id: '10',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.curtainWallPanel'),
      },
      {
        id: '11',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.door'),
      },
      {
        id: '12',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductFitting'),
      },
      {
        id: '13',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductRectangular'),
      },
      {
        id: '14',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.ductRound'),
      },
      {
        id: '15',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.equipment'),
      },
      {
        id: '16',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.lightFixture'),
      },
      {
        id: '17',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.object'),
      },
      {
        id: '18',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.opening'),
      },
      {
        id: '19',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.pipeAndConduit'),
      },
      {
        id: '20',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.pipeFitting'),
      },
      {
        id: '21',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.railing'),
      },
      {
        id: '22',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.rebar'),
      },
      {
        id: '23',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.roof'),
      },
      {
        id: '24',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.room'),
      },
      {
        id: '25',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.slab'),
      },
      {
        id: '26',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.stair'),
      },
      {
        id: '27',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.surface'),
      },
      {
        id: '28',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.wall'),
      },
      {
        id: '29',
        name: this.translocoService.translate('qtyTakeoffFeature.itemTypes.window'),
      },
    ];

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

    this.gridOptions.dataSource = this.mockTakeoffItems;
    this.gridOptions.trimValues = true;
  }
}
