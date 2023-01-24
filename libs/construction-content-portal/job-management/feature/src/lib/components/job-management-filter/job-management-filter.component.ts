import { Component, Input, OnInit } from '@angular/core';
@Component({
  selector: 'mep-ccui-job-management-filter',
  templateUrl: './job-management-filter.component.html',
  styleUrls: ['./job-management-filter.component.scss'],
})
export class JobManagementFilterComponent implements OnInit {
  @Input() filterItems;
  @Input() filterTitle: string;
  public selectedIndex: number;
  readonly translationBaseSelector = 'jobManagement.jobManagementSummary';

  constructor() {}

  ngOnInit(): void {}

  public changeSelection(event: any, index: number, item) {
    this.selectedIndex = event.target.checked ? index : undefined;
  }
}
