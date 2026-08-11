import { Component, Input, OnChanges, SimpleChanges, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { DxDataGridComponent, DxDateRangeBoxComponent } from 'devextreme-angular';
import { DatePipe } from '@angular/common';
import { ContentReadyEvent } from 'devextreme/ui/data_grid';
import { ValueChangedEvent } from 'devextreme/ui/date_range_box';
import { IssueTypesList, ReportFittingIssues, ReportIssueTypeFilter } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-request-status-popup-grid',
  templateUrl: './request-status-popup-grid.component.html',
  styleUrl: './request-status-popup-grid.component.scss',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [DatePipe],
})
export class RequestStatusPopupGridComponent implements OnChanges {
  @Input() selectedStatus: string;
  @Input() dataSource: ReportFittingIssues[];
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  @ViewChild('dateRangeBox', { static: false }) dateRangeBox: DxDateRangeBoxComponent;

  searchQuery: string;
  visibleCount: number;
  tableHeight: number = 710;
  manufacturerToolTips: Map<number, boolean> = new Map();
  userEmailToolTips: Map<number, boolean> = new Map();
  descriptionTooltips: Map<number, boolean> = new Map();

  ngOnChanges({ selectedStatus }: SimpleChanges): void {
    if (selectedStatus?.currentValue && this.dataGrid) {
      selectedStatus.currentValue = selectedStatus.currentValue.replace(/\s+/g, '');
      this.dataGrid.instance.clearFilter();
      //  reset date range box value on tab change
      this.dateRangeBox.instance.reset();

      this.selectedStatus = selectedStatus.currentValue;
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

      if (this.selectedStatus !== 'All') {
        this.dataGrid.instance.filter([
          ['submissionDate', '>=', startDate],
          'and',
          ['submissionDate', '<=', endDate],
          ['status', '=', this.selectedStatus],
        ]);
      } else {
        this.dataGrid.instance.filter([['submissionDate', '>=', startDate], 'and', ['submissionDate', '<=', endDate]]);
      }
    } else if (start === null && end === null) {
      // clear filters when date-range filter is reset
      this.dataGrid.instance.clearFilter();

      // apply again filter by status if necessary
      if (this.selectedStatus !== 'All') {
        this.dataGrid.instance.filter([['status', '=', this.selectedStatus]]);
      }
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

  calculateIssueTypeCellValue(rowData: ReportFittingIssues): string {
    return rowData.issueTypes.toString();
  }

  getIssueTypeFilters(): ReportIssueTypeFilter[] {
    return [
      {
        value: [this.calculateIssueTypeCellValue, '=', ''],
        text: '(Blank)',
      },
      ...IssueTypesList.map((issueType) => ({
        value: [this.calculateIssueTypeCellValue, 'contains', issueType.enumValue],
        text: issueType.value,
      })),
    ];
  }

  customFilterExpression = (filterValue: string) => {
    if (!filterValue) {
      return null;
    }

    // remove any spaces and turn to all characters to lowercase
    const normalizedIssueTypes = filterValue.replace(/\s+/g, '').toLowerCase();

    return ['issueTypes', 'contains', normalizedIssueTypes];
  };

  addToTooltipMaps(isTruncated: boolean, id: number, type: string): void {
    if (type === 'manufacturer') {
      this.manufacturerToolTips.set(id, isTruncated);
    } else if (type === 'userEmail') {
      this.userEmailToolTips.set(id, isTruncated);
    } else if (type === 'description') {
      this.descriptionTooltips.set(id, isTruncated);
    }
  }

  isTooltipVisible(id: number, type: string): boolean {
    if (type === 'manufacturer') {
      return this.manufacturerToolTips.get(id) || false;
    } else if (type === 'userEmail') {
      return this.userEmailToolTips.get(id) || false;
    } else if (type === 'description') {
      return this.descriptionTooltips.get(id) || false;
    }
  }
}
