import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class AiDesignationsPreviewGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get designationDescription() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.designationsAutoCreate.description'),
      dataField: 'description',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      allowEditing: true      
    });
  }
}
