import { TranslocoService } from '@ngneat/transloco';
import { GridColumn } from '../../models/grid-column';
import { GridConfig } from '../../models/grid-config';

export class NorthAmericaMechanicalProviderConfig {
  gridConfig: GridConfig;
  constructor(private translocoService: TranslocoService) {
    this.gridConfig = {
      columnDefinitions: this.getGridColumns()
    };
  }

  private getGridColumns() {
    return <GridColumn[]>[
      {
        dataField: 'id',
        visible: false
      },
      {
        dataField: 'takeoffId',
        visible: false
      },
      {
        dataField: 'picklistName',
        visible: false
      },
      {
        dataField: 'systemId',
        visible: false
      },
      {
        dataField: 'systemName',
        visible: false
      },
      {
        dataField: 'systemColor',
        visible: false
      },
      {
        dataField: 'fittingEntryId',
        visible: false
      },
      {
        dataField: 'itemName',
        visible: false
      },
      {
        dataField: 'customItem',
        visible: false
      },
      {
        dataField: 'jobItem',
        visible: false
      },
      {
        dataField: 'picklistId',
        visible: false
      },
      {
        dataField: 'catalog',
        visible: false
      },
      {
        dataField: 'sortOrder',
        visible: false
      },
      {
        dataField: 'version',
        visible: false
      },
      {
        dataField: 'catalogueNumber',
        caption: this.translocoService.translate('estimateTakeoff.grid.catalogueNumber'),
        allowFiltering: true,
        allowEditing: false
      },
      {
        dataField: 'itemName',
        caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
        allowFiltering: true,
        allowEditing: false,
        width: 300
      },
      {
        dataField: 'sizeId',
        caption: this.translocoService.translate('estimateTakeoff.grid.size'),
        allowFiltering: true,
        minWidth: 50,
        cssClass: 'editable-cell',
        editCellTemplate: 'sizeEditTemplate'
      },
      {
        dataField: 'quantity',
        caption: this.translocoService.translate('estimateTakeoff.grid.quantity'),
        allowFiltering: true,
        cellTemplate: 'precisionTwoCell',
        editCellTemplate: 'quantityEditTemplate'
      },
      {
        dataField: 'unitPrice',
        allowFiltering: true,
        allowEditing: false,
        cellTextAlign: 'right',
        cellTemplate: 'precisionTwoCell',
        headerCellTemplate: 'unitPriceHeaderTemplate'
      },
      {
        dataField: 'discountMultiplier',
        caption: this.translocoService.translate('estimateTakeoff.grid.discountMultiplier'),
        allowFiltering: true,
        allowEditing: false,
        cellTemplate: 'discountMultiplierTemplate'
      },
      {
        dataField: 'netPrice',
        allowFiltering: true,
        allowEditing: false,
        cellTemplate: 'precisionTwoCell',
        headerCellTemplate: 'netPriceHeaderTemplate'
      },
      {
        dataField: 'unitLabor',
        caption: `${this.translocoService.translate('estimateTakeoff.grid.labor')} (${this.translocoService.translate(
          'estimateTakeoff.grid.hrs'
        )})`,
        allowFiltering: true,
        allowEditing: false,
        cellTemplate: 'precisionThreeCell'
      },
      {
        dataField: 'pricePerUnit',
        caption: `${this.translocoService.translate('estimateTakeoff.grid.pricePerUnit')}`,
        allowFiltering: true,
        allowEditing: false
      },
      {
        dataField: 'priceTotal',
        allowFiltering: true,
        allowEditing: false,
        cssClass: "price-total-template",
        cellTemplate: 'precisionTwoCell',
        headerCellTemplate: 'priceTotalHeaderTemplate'
      },
      {
        dataField: 'laborTotal',
        caption: `${this.translocoService.translate(
          'estimateTakeoff.grid.totalLabor'
        )} (${this.translocoService.translate('estimateTakeoff.grid.hrs')})`,
        allowFiltering: true,
        allowEditing: false,
        cssClass: "labor-total-template",
        cellTemplate: 'precisionThreeCell'
      }
    ];
  }
}
