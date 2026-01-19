import { Injectable } from '@angular/core';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class TakeoffAssemblyToReplaceGridColumnDefinition {
  constructor(public translocoService: TranslocoService) {}

  assemblyDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.assemblyDescription'),
    width: '50%',
  });

  takeoffType = createColumnOptions({
    dataField: 'assemblyType',
    caption: this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.takeoffType'),
    width: '25%',
    customizeText: (cellInfo) => {
      const assemblyType = cellInfo.value;
      switch (assemblyType) {
        case AssemblyType.Count:
          return this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.count');
        case AssemblyType.Length:
          return this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.length');
        case AssemblyType.LengthAndCount:
          return this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.lengthAndCount');
        default:
          return assemblyType?.toString() || '';
      }
    },
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.totalPrice'),
    width: '12.5%',
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: this.translocoService.translate('estimateTakeoffFeature.replaceAssembly.grid.totalLabor'),
    width: '12.5%',
    cellTemplate: 'precisionThreeCell',
  });
}
