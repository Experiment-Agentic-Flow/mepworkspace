import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class FavoriteItemsGridColumnDefinition {
  private contentViewType: ContentViewType;
  constructor(private translocoService: TranslocoService, private stateService: StateService) {
    this.stateService.contentViewType$.subscribe((contentViewType) => {
      this.contentViewType = contentViewType;
    });
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('itemManagerFeature.itemList.catalogNumber'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
  });

  itemDescription = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('itemManagerFeature.itemList.description'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('itemManagerFeature.itemList.sizeString'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('itemManagerFeature.itemManager.itemType'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '20%',
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('itemManagerFeature.itemManager.manufacturer'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
  });

  itemSource = createColumnOptions({
    dataField: 'source',
    caption: this.translocoService.translate('itemManagerFeature.itemList.itemSource'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width: '15%',
    calculateCellValue: (rowData) => {
      return rowData.source === Catalog.TopazComponent && this.contentViewType === ContentViewType.UK
        ? this.translocoService.translate(`source.${Catalog.Luckins}`)
        : this.translocoService.translate(`source.${rowData.source}`);
    },
  });

  sortOrder = createColumnOptions({
    dataField: 'sortOrder',
    dataType: 'number',
    visible: false,
    cssClass: 'read-only-cell',
    sortOrder: 'asc',
  });
}
