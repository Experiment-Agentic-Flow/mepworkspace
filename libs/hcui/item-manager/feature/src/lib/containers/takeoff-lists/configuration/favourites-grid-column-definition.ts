import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';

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
    width:"50%"    
  });

  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('itemManager.industry'),
    cssClass: 'read-only-cell',
    minWidth: 100,
    width:"50%"
  });
}
