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
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.columns.name'),
      dataType: 'string',
      allowSorting: true,
      sortOrder: 'asc',
    });
  }

  private getUnallocatedCostColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'unallocatedCost',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.columns.unallocatedCost'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
    });
  }

  private getGroupedByColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'groupedBy',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.columns.groupedBy'),
      dataType: 'string',
      allowSorting: true,
    });
  }

  private getRoundTotalColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'roundTotal',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.columns.roundTotal'),
      dataType: 'number',
      allowSorting: true,
      headerCellTemplate: 'currencyHeaderCell',
      alignment: 'right',
    });
  }

  private getAutoAllocationMethodColumn(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'autoAllocationMethod',
      caption: this.translocoService.translate('bidBreakdownFeature.bidBreakdownsGrid.columns.autoAllocationMethod'),
      dataType: 'string',
      allowSorting: true,
    });
  }
}
