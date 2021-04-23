import { Injectable } from "@angular/core";
import { createColumnOptions, MEPColumnOptions } from "@hcworkspace/hcui/shared/ui";
import { TranslocoService } from "@ngneat/transloco";

@Injectable({
  providedIn: 'root'
})

export class ContractsListColumnDefinition {

  constructor(private translocoService: TranslocoService) { }

  get id(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'id',
      caption: this.translocoService.translate('contracts.list.id'),
      width: '15%',
    });
  }

  get name(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: this.translocoService.translate('contracts.list.name'),
      width: '15%',
    });
  }

  get description(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'description',
      caption: this.translocoService.translate('contracts.list.description'),
      width: '40%',
    });
  }

  get creationDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'creationDate',
      caption: this.translocoService.translate('contracts.list.creationDate'),
      sortIndex: 0,
      sortOrder: 'desc',
      width: '15%',
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('contracts.list.status'),
      width: '15%',
    });
  }
}