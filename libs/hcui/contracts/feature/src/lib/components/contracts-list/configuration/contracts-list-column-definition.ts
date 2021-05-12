import { Injectable } from '@angular/core';
import { ContractStatus } from '@hcworkspace/data-models/estimate-models';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/hcui/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable({
  providedIn: 'root',
})
export class ContractsListColumnDefinition {
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService) {}

  get contractId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'contractId',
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

  get createdDate(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'createdDate',
      caption: this.translocoService.translate('contracts.list.creationDate'),
      sortIndex: 0,
      sortOrder: 'desc',
      width: '15%',
      customizeText: (cellInfo: { value: Date }) => {
        return this.translocoLocaleService.localizeDate(cellInfo.value, this.translocoService.getActiveLang());
      },
    });
  }

  get status(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'status',
      caption: this.translocoService.translate('contracts.list.status'),
      width: '15%',
      customizeText: (cellInfo: { value: string }) => {
        switch (cellInfo.value as ContractStatus) {
          case ContractStatus.InProgress:
            return this.translocoService.translate('contracts.contractStatuses.inProgress');
          case ContractStatus.Complete:
            return this.translocoService.translate('contracts.contractStatuses.complete');
          case ContractStatus.OnHold:
            return this.translocoService.translate('contracts.contractStatuses.onHold');
          default:
            return '';
        }
      },
    });
  }
}
