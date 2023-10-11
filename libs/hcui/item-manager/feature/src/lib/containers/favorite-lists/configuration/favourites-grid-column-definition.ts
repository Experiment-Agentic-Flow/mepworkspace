import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { FavoritesNameCellTemplateComponent } from '../templates/favorites-name-cell-template.component';

@Injectable({
  providedIn: 'root'
})
export class FavouritesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}
  name = createColumnOptions({
    dataField: 'name',
    caption: this.translocoService.translate('name'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"50%",
    customCellTemplate: {
      templateName: 'favoritesNameCellTemplate',
      component: FavoritesNameCellTemplateComponent,
    },   
  });

  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('itemManagerFeature.itemManager.industry'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"50%"
  });
  
  //Havent decided if column should be in the grid yet these can be specified in favouritesGridConfig.getGridColumns()
  createdBy = createColumnOptions({
    dataField: 'createdBy',
    caption: this.translocoService.translate('createdBy'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"25%"
  });

  //Havent decided if column should be in the grid yet
  lastModified = createColumnOptions({
    dataField: 'lastModified',
    dataType: 'date',
    format: 'shortDate',
    caption: this.translocoService.translate('lastModified'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"25%",
    sortOrder: "asc"
  });

  //Havent decided if column should be in the grid yet
  sortOrder = createColumnOptions({
    dataField: 'sortOrder',
    dataType: 'number',  
    visible: false,
    cssClass: 'read-only-cell',
    sortOrder: "asc"
  });
}
