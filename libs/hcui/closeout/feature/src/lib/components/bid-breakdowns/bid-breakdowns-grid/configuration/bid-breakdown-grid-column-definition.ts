import { inject, Injectable } from '@angular/core';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Injectable()
export class BidBreakdownGridColumnDefinition {
  private readonly translocoService = inject(TranslocoService);

  constructor() {}

  getColumns(): MEPColumnOptions[] {
    return [
      this.getNameColumn(),
      this.getUnallocatedCostColumn(),
      this.getGroupedByColumn(),
      this.getRoundTotalColumn(),
      this.getAutoAllocationMethodColumn()
    ];
  }

  private getNameColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'name',
      caption: 'Name',
      dataType: 'string',
      allowSorting: true,
      sortOrder: 'asc',
    });
  }

  private getUnallocatedCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'unallocatedCost',
      caption: 'Unallocated Cost',
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
    });
  }

  private getGroupedByColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'groupedBy',
      caption: 'Grouped By',
      dataType: 'string',
      allowSorting: true,
    });
  }

  private getRoundTotalColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'roundTotal',
      caption: 'Round Total',
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
    });
  }

  private getAutoAllocationMethodColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'autoAllocationMethod',
      caption: 'Auto Allocation Method',
      dataType: 'string',
      allowSorting: true,
    });
  }
}
