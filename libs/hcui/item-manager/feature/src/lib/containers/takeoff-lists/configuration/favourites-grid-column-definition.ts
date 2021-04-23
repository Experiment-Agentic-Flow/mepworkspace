import { Injectable } from '@angular/core';
import { PriceLaborUnitCellTemplateComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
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
  });

  industry = createColumnOptions({
    dataField: 'industry',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemDescription'),
    cssClass: 'read-only-cell',
  });
  
  createdBy = createColumnOptions({
    dataField: 'createdBy',
    caption: this.translocoService.translate('estimateTakeoff.grid.material'),
    cssClass: 'read-only-cell',
  });

  lastModified = createColumnOptions({
    dataField: 'lastModified',
    caption: this.translocoService.translate('estimateTakeoff.grid.itemType'),
    cssClass: 'read-only-cell',
  });
}
