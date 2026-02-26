import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class AiSchedulesPreviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get designationKey() {
    return createColumnOptions({
      caption: this.translocoService.translate('schedules.scheduleReader.key'),
      dataField: 'key',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      width: 'auto'
    });
  }
  
  get designationDescription() {
    return createColumnOptions({
      caption: this.translocoService.translate('schedules.scheduleReader.description'),
      dataField: 'description',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true,
      width: '100%'
    });
  }
}
