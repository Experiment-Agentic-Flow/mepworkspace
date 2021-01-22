import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-filter-grouping-edit-toolbar',
  templateUrl: './filter-grouping-edit-toolbar.component.html',
  styleUrls: ['./filter-grouping-edit-toolbar.component.scss']
})
export class FilterGroupingEditToolbarComponent {

  @Input() showEdit: boolean;
  
  constructor() { }
  
}
