import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TakeoffItemToReplaceGridColumnDefinition } from '../../takeoff-item-to-replace-grid/configuration/takeoff-item-to-replace-grid-column-definition';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ReplaceSizeEditCellTemplateComponent } from '../../templates/replace-size-edit-cell-template/replace-size-edit-cell-template.component';
import { ReplaceSizeHeaderCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';
import { ReplaceSizeCellTemplateComponent } from '../../templates/replace-size-cell-template/replace-size-cell-template.component';

@Injectable()
export class TakeoffSelectedReplacementItemGridColumnDefinition extends TakeoffItemToReplaceGridColumnDefinition {
  constructor(translocoService: TranslocoService) {
    super(translocoService);
  }

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    customHeaderCellTemplate: {
      templateName: 'replaceSizeHeaderCellTemplate',
      component: ReplaceSizeHeaderCellTemplateComponent,
    },
    customCellTemplate: {
      templateName: 'replaceSizeCellTemplate',
      component: ReplaceSizeCellTemplateComponent,
    },
    customEditCellTemplate: {
      templateName: 'replaceSizeEditCellTemplate',
      component: ReplaceSizeEditCellTemplateComponent,
    },
    allowEditing: true,
  });
}
