import { Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../../transloco.scope';
import { NameNotDetectedNotificationCellTemplate } from '../templates/name-not-detected-notification-cell-template.component';

@Injectable()
export class DrawingsRenameReviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get originalDrawingName(): MEPColumnOptions {
    return createColumnOptions({
      caption: this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.grid.originalName`),
      dataField: 'originalDrawingName',
      width: '50%',
    });
  }

  get extractedDrawingName(): MEPColumnOptions {
    return createColumnOptions({
      caption: this.translocoService.translate(`${featureScopeName}.drawingsRenameReview.grid.nameBasedOnSearch`),
      dataField: 'extractedDrawingName',
      width: '50%',
      customCellTemplate: {
        component: NameNotDetectedNotificationCellTemplate,
        templateName: 'nameNotDetectedNotificationCellTemplate',
      }
    });
  }
}
