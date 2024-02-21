import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class PriceRequestListGridColumnDefinition {

  readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';

  constructor(
    private translocoService: TranslocoService,
  ) {}

  get job() {
   return createColumnOptions({
     caption: this.translocoService.translate(`${this.translationBaseSelector}.job`),
     dataField: 'job',
     name: 'groupHeaderJob',
     allowGrouping: true,
     allowFiltering: true,
     allowHeaderFiltering: true,
     columns: [this.id,this.branch,this.requestType,this.requested,this.contractor,this.requestedBy,this.priceColumn,this.items ],
   });
  }

  id = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.id`),
    dataField: 'id',
    name: 'id',
    allowGrouping: true,
    allowFiltering: true,
    filterType: 'exclude',
    allowSorting: true,
    sortOrder: 'asc',
    allowHeaderFiltering: false
  });

  branch = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.branch`),
    dataField: 'branch',
    name: 'branch',
    allowGrouping: true,
    allowFiltering: true,
    filterType: 'exclude',
    allowSorting: true,
    allowHeaderFiltering: true
  });

  requestType = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.requestType`),
    dataField: 'requestType',
    name: 'requestType',
    allowGrouping: true,
    allowFiltering: true,
    filterType: 'exclude',
    allowSorting: true,
    allowHeaderFiltering: true
  });

  requested = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.requestDate`),
    dataField: 'requested',
    dataType: 'date',
    name: 'requested',
    allowGrouping: true,
    allowFiltering: true,
    selectedFilterOperation: 'between',
    allowSorting: true,
    allowHeaderFiltering: true,
    filterType: 'exclude',
  });

  contractor = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.contractor`),
    dataField: 'contractor',
    name: 'contractor',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true,
    filterType: 'exclude',
  });

  requestedBy = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.requestedBy`),
    dataField: 'requestedBy',
    name: 'requestedBy',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true,
    filterType: 'exclude',
  });

  priceColumn = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.priceColumn`),
    dataField: 'priceColumn',
    name: 'priceColumn',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true,
    filterType: 'exclude',
  });

  items = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.items`),
    dataField: 'items',
    name: 'items',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: false,
    filterType: 'exclude',
  });

  get distributorPrice() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.distributorPrice`),
      dataField: 'distributorPrice',
      name: 'groupHeaderDistributorPrice',
      allowGrouping: true,
      allowFiltering: true,
      allowHeaderFiltering: true,
      columns: [ this.mainItem, this.altOnly, this.noPrice, this.noMatch, this.alt ],
    });
  }

  mainItem = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.mainItem`),
    dataField: 'mainItem',
    name: 'mainItem',
    filterType: 'exclude',
    selectedFilterOperation: 'between',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true
  });

  altOnly = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.altOnly`),
    dataField: 'altOnly',
    name: 'altOnly',
    filterType: 'exclude',
    selectedFilterOperation: 'between',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true
  });

  noPrice = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.noPrice`),
    dataField: 'noPrice',
    name: 'noPrice',
    filterType: 'exclude',
    selectedFilterOperation: 'between',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true
  });

  noMatch = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.noMatch`),
    dataField: 'noMatch',
    name: 'noMatch',
    filterType: 'exclude',
    selectedFilterOperation: 'between',
    allowGrouping: true,
    allowFiltering: true,
    allowHeaderFiltering: true
  });

  alt = createColumnOptions({
    caption: this.translocoService.translate(`${this.translationBaseSelector}.alt`),
    dataField: 'alt',
    name: 'alt',
  });

}
