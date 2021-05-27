import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class FavouriteItemsGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  name = createColumnOptions({
    dataField: 'description',
    caption: this.translocoService.translate('name'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"50%"    
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('itemManager.manufacturer'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"50%"
  });
  
  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('itemList.catalogNumber'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"25%"
  });

  size = createColumnOptions({
    dataField: 'size',
    caption: this.translocoService.translate('itemList.sizeString'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"25%"
  });

  itemType = createColumnOptions({
    dataField: 'itemType',
    caption: this.translocoService.translate('itemManager.itemType'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"25%"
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
