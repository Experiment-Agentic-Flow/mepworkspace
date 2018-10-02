import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-filter-takeoff',
  templateUrl: './filter-takeoff.component.html',
  styleUrls: ['./filter-takeoff.component.css']
})
export class FilterTakeoffComponent implements OnInit {
  treeBoxValue: string[];
  constructor() { }

  ngOnInit() {
  }

  mockFilterOptions: any[] = [
    {
        ID: '1',
        name: 'System',
        expanded: true
    },
    {
        ID: '1_1',
        filterId: '1',
        name: 'Chilled Water Supply'
    },
    {
        ID: '1_2',
        filterId: '1_2',
        name: 'Fire Alarm'
    },
    {
        ID: '2',
        name: 'Users',
        expanded: true
    },
    {
        ID: '2_1',
        filterId: '2',
        name: 'William Thomas'
    },
    {
        ID: '3',
        name: 'Type',
        expanded: true
    },
    {
        ID: '3_1',
        filterId: '3',
        name: 'Non Takeoff'
    }
];

}
