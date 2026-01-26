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
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '60%',
      minWidth: 150,
    });
  }

  get key() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.key'),
      dataField: 'key',
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '5%',
      minWidth: 100,
    });
  }

  get designationDescription() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.designationDescription'),
      dataField: 'description',
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '35%',
      minWidth: 150,
    });
  }

  get assemblyTakeoffType() {
    return createColumnOptions({
      caption: this.translocoService.translate('assemblies.assembliesGrid.takeoffType'),
      dataField: 'assemblyType',
      calculateDisplayValue: (rowData) =>
        this.translocoService.translate(`assemblies.assemblyDetails.takeoffType_${rowData.assemblyType}`),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '26%',
      minWidth: 100,
    });
  }

  get creationDate() {
    return createColumnOptions({
      dataField: 'created',
      caption: this.translocoService.translate('assemblies.assembliesGrid.creationDate'),
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '17%',
      minWidth: 100,
    });
  }

  get modificationDate() {
    return createColumnOptions({
      dataField: 'modified',
      caption: this.translocoService.translate('assemblies.assembliesGrid.modificationDate'),
      cssClass: 'read-only-cell',
      dataType: 'date',
      format: getDateFormatter(true, this.translocoService.getActiveLang()),
      allowResizing: true,
      allowSorting: false,
      allowFiltering: false,
      width: '17%',
      minWidth: 100,
    });
  }
}
