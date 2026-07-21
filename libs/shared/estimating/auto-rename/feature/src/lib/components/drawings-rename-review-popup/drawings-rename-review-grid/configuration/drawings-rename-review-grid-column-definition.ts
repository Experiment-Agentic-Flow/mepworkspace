import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../../transloco.scope';
import { AutoRenameResultCellTemplateComponent } from '../templates/auto-rename-cell-template/auto-rename-result-cell-template.component';
import { AutoRenameResultEditCellTemplateComponent } from '../templates/auto-rename-edit-cell-template/auto-rename-result-edit-cell-template.component';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

@Injectable()
export class DrawingsRenameReviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get originalDrawingName(): MEPColumnOptions {
    return createColumnOptions({
      caption: this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.grid.originalName`),
      dataField: 'originalDrawingName',
      width: '50%',
      customCellTemplate: {
        templateName: 'drawingFullNameCellTemplate',
        component: DrawingFullNameCellTemplateComponent,
      },
    });
  }

  get extractedDrawingName(): MEPColumnOptions {
    return createColumnOptions({
      caption: this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.grid.nameBasedOnSearch`),
      dataField: 'extractedDrawingName',
      width: '50%',
      customCellTemplate: {
        component: AutoRenameResultCellTemplateComponent,
        templateName: 'autoRenameResultCellTemplateComponent',
      },
      customEditCellTemplate: {
        component: AutoRenameResultEditCellTemplateComponent,
        templateName: 'autoRenameResultEditCellTemplateComponent',
      },
    });
  }
}
