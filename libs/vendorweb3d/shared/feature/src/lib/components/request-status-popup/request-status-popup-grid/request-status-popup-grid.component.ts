import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { DatePipe } from '@angular/common';
import { ContentReadyEvent } from 'devextreme/ui/data_grid';
import { ValueChangedEvent } from 'devextreme/ui/date_range_box';
import { ReportFittingIssues } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-request-status-popup-grid',
  templateUrl: './request-status-popup-grid.component.html',
  styleUrl: './request-status-popup-grid.component.scss',
  standalone: false,
  providers: [DatePipe],
})
export class RequestStatusPopupGridComponent implements OnChanges {
  @Input() selectedStatus: string;
  @Input() dataSource: ReportFittingIssues[];
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  searchQuery: string;
  visibleCount: number;
  tableHeight: number = 710;
  noResultsText: string = 'No results matched your criteria.';

  ngOnChanges({ selectedStatus }: SimpleChanges): void {
    if (selectedStatus?.currentValue && this.dataGrid) {
      this.clearSearchPanel();
      this.dataGrid.instance.getCombinedFilter();
      this.dataGrid.instance.clearFilter();
      if (selectedStatus.currentValue !== 'All') {
        this.dataGrid.instance.filter([['status', '=', selectedStatus.currentValue]]);
      }
    }
  }

  clearSearchPanel(): void {
    this.dataGrid.instance.clearFilter('search');
  }

  dateChanged(event: ValueChangedEvent): void {
    const [start, end] = event.value;

    if (start && end) {
      // we need to set startDate at the begining of the day and endDate at the end of the day 
      // in order to corectly compare with submissionDate, otherwhise both values will be at the begining of the day
      const startDate = new Date(start);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(end);
      endDate.setHours(23, 59, 59, 999);

     this.dataGrid.instance.filter([['submissionDate', '>=', startDate], 'and'
      , ['submissionDate', '<=', endDate]]);
    } else {
      this.dataGrid.instance.clearFilter('submissionDate');
    }
  }

  formatStatusText(status: string) {
    return status.replace(/([A-Z])/g, ' $1').trim();
  }

  onContentReady(e: ContentReadyEvent): void {
    const count = e.component.totalCount();
    this.visibleCount = count;
    this.tableHeight = this.visibleCount > 20 ? 710 : 660;
  }
}
