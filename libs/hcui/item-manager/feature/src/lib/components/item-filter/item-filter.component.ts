import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-item-filter',
  templateUrl: './item-filter.component.html',
  styleUrls: ['./item-filter.component.scss']
})
export class ItemFilterComponent implements OnInit {
  @Input() filterData: string[];
  @Input() selectedFilter: string;
  @Output() filterSelected = new EventEmitter<string>();
  constructor() { }

  ngOnInit() {
  }

  setActiveFilter(selectedFilter: string) {
    this.filterSelected.emit(selectedFilter);
  }
}
