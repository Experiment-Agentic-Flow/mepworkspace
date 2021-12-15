import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { TakeoffItemToReplaceGridColumnDefinition } from '../../takeoff-item-to-replace-grid/configuration/takeoff-item-to-replace-grid-column-definition';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ReplaceSizeEditCellTemplateComponent } from '../../templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { ReplaceSizeHeaderCellTemplateComponent } from '../../templates/replace-size-header-cell-template/replace-size-header-cell-template.component';

@Injectable()
export class TakeoffSelectedReplacementItemGridColumnDefinition extends TakeoffItemToReplaceGridColumnDefinition {
  constructor(translocoService: TranslocoService) {
    super(translocoService);
  }

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoff.grid.size'),
    customHeaderCellTemplate: {
      templateName: 'replaceSizeHeaderCellTemplate',
      component: ReplaceSizeHeaderCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'replaceSizeEditCellTemplate',
      component: ReplaceSizeEditCellTemplateComponent,
    },
    allowEditing: true,
  });
}
