import { Injectable } from '@angular/core';
import { createColumnOptions, getDateFormatter } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable({ providedIn: 'root' })
export class AssembliesGridColumnDefinition {
  constructor(private translocoService: TranslocoService) {}

  get assemblyDescription() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.assemblyDescription'),
      dataField: 'description',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }

  get designationDescription() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.designationDescription'),
      dataField: 'description',
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }

  get assemblyTakeoffType() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.takeoffType'),
      dataField: 'assemblyType',
      calculateDisplayValue: (rowData) =>
        this.translocoService.translate(`assemblies.assemblyDetails.takeoffType_${rowData.assemblyType}`),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }

  get creationDate() {
    return createColumnOptions({
      dataField: 'created',
      caption: this.translocoService.translate('assemblies.assembliesGrid.creationDate'),
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }

  get modificationDate() {
    return createColumnOptions({
      dataField: 'modified',
      caption: this.translocoService.translate('assemblies.assembliesGrid.modificationDate'),
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
      allowResizing: false,
      allowSorting: false,
      allowFiltering: false,
      width: '33%',
    });
  }
}
