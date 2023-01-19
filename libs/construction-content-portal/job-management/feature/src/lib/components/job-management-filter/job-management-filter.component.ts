import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-ccui-job-management-filter',
  templateUrl: './job-management-filter.component.html',
  styleUrls: ['./job-management-filter.component.scss']
})
export class JobManagementFilterComponent implements OnInit {
  selectedIndex: number;
  @Input() filterItems;

  constructor() { }

  ngOnInit(): void {
  }

  changeSelection(event: any, index: number, item) {
    this.selectedIndex = event.target.checked ? index : undefined;
  }

}
