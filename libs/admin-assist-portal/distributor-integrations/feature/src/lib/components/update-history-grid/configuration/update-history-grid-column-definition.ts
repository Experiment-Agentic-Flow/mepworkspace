import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { StageCellTemplateComponent } from '../templates/stage-cell-template.component';
import { StatusCellTemplateComponent } from '../templates/status-cell-template.component';
import { ActionCellTemplateComponent } from '../templates/action-cell-template.component';
import { EditedByCellTemplateComponent } from '../templates/edited-by-cell-template.component';
import { DateCellTemplateComponent } from '../templates/date-cell-template.component';

@Injectable()
export class UpdateHistoryGridColumnDefinition {
  private readonly translationBaseSelector = 'distributorIntegrations.historyGrid';

  constructor(private translocoService: TranslocoService) {}

  get stage() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.stage`),
      dataField: 'transitionStatus',
      name: 'stage',
      minWidth: 175,
      alignment: 'left',
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      customCellTemplate: {
        templateName: 'stageTemplate',
        component: StageCellTemplateComponent,
      },
    });
  }

  get status() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'integrationStatus',
      name: 'status',
      minWidth: 100,
      alignment: 'center',
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      customCellTemplate: {
        templateName: 'statusTemplate',
        component: StatusCellTemplateComponent,
      },
    });
  }

  get action() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.action`),
      dataField: 'action',
      name: 'action',
      minWidth: 200,
      alignment: 'left',
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      customCellTemplate: {
        templateName: 'actionTemplate',
        component: ActionCellTemplateComponent,
      },
    });
  }

  get editedBy() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.editedBy`),
      dataField: 'actionBy',
      name: 'editedBy',
      minWidth: 100,
      alignment: 'left',
      visible: true,
      allowSorting: false,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      customCellTemplate: {
        templateName: 'editedByTemplate',
        component: EditedByCellTemplateComponent,
      },
    });
  }

  get date() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.date`),
      dataField: 'actionDateTimeUtc',
      name: 'date',
      minWidth: 250,
      alignment: 'left',
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: false,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: false,
      allowHiding: false,
      sortOrder: 'desc',
      customCellTemplate: {
        templateName: 'dateTemplate',
        component: DateCellTemplateComponent,
      },
    });
  }
}
