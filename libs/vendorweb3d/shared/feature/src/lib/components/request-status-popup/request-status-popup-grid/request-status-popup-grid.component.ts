import { Component, Input, input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'mep-request-status-popup-grid',
  templateUrl: './request-status-popup-grid.component.html',
  styleUrl: './request-status-popup-grid.component.scss',
  standalone: false,
  providers: [DatePipe],
})
export class RequestStatusPopupGridComponent implements OnChanges {
  @Input() selectedStatus: string;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  searchQuery: string;
  visibleCount: number;

  originalData: any = [
    {
      id: 1,
      status: 'Under Review',
      submissionDate: new Date(),
      manufacturer: 'ABB',
      userEmail: 'johnDoe.mail.com',
      issueTypes: ['DataInaccurate'],
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 2,
      status: 'Submitted',
      submissionDate: '',
      manufacturer: 'ABrelgkekgekgperpgkpekpgpepgkergpekgkerpgperkgpekgpekgpekgkpegeperB',
      userEmail: 'johnDoe.mail.com',
      issueTypes: ['DataInaccurate'],
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 3,
      status: 'Denied',
      submissionDate: '',
      manufacturer: 'ABB',
      userEmail: 'johnDoe.mail.com',
      issueTypes: ['Other', 'MissingSizes', 'DataInaccurate'],
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 4,
      status: 'Completed',
      submissionDate: '',
      manufacturer: 'ABB',
      userEmail: 'johnDoe.mail.com',
      issueTypes: ['MissingSizes'],
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
    {
      id: 5,
      status: 'Completed',
      submissionDate: '',
      manufacturer: 'test',
      userEmail: 'johnDoe.mail.com',
      issueTypes: ['MissingSizes'],
      description: 'lorem ipsum lwbjgorejerojberjoboer lorremerkb eroboerbneron',
    },
  ];

  dataSource = this.originalData;

  constructor(private datePipe: DatePipe) {}

  ngOnChanges({ selectedStatus }: SimpleChanges): void {
    if (selectedStatus?.currentValue && this.dataGrid) {
      this.clearSearchPanel();
      this.dataGrid.instance.getCombinedFilter()
      if (selectedStatus.currentValue === 'All') {
        this.dataGrid.instance.clearFilter();
      } else {
        this.dataGrid.instance.filter([['status', '=', selectedStatus.currentValue]]);
      }

    }
  }

  clearSearchPanel(): void {
    this.dataGrid.instance.clearFilter('search');

  }


  dateChanged(event): void {
    const [start, end] = event.value;
  
    if (start && end) {
      console.log('hy')
      this.dataGrid.instance.filter([
        ['submissionDate', '>=', start],
        'and',
        ['submissionDate', '<=', end]
      ]);
    } else {
    this.dataGrid.instance.clearFilter();
  }
  console.log(this.dataGrid.instance.getCombinedFilter(), this.dataGrid)
  }


  onContentReady(e) {
    console.log(e)
    const count = e.component.totalCount();
    this.visibleCount = count;
  }
}
