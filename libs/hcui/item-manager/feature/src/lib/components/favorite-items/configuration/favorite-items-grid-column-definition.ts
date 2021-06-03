import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class FavoriteItemsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  itemDescription = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('itemList.description'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"20%"    
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('itemManager.manufacturer'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"20%"
  });
  
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('itemList.catalogNumber'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"20%"
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('itemList.sizeString'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"20%"
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('itemManager.itemType'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"20%"
  });


  // //Havent decided if column should be in the grid yet
  // sortOrder = createColumnOptions({
  //   dataField: 'sortOrder',
  //   dataType: 'number',  
  //   visible: false,
  //   cssClass: 'read-only-cell',
  //   sortOrder: "asc"
  // });
}
