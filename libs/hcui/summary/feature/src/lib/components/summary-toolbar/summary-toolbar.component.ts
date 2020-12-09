import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss']
})
export class SummaryToolbarComponent implements OnInit {
  groupingsList = [
    { id: 'id-1', name: 'Drawing' },
    { id: 'id-2', name: 'System' },
    { id: 'id-3', name: 'Item Type' },
    { id: 'id-4', name: 'Manufacturer' },
    { id: 'id-5', name: 'Supplier' }
  ];
  itemGroupingsVisible = false;
  itemGroupingIds: string[] = [];

  constructor() { }

  ngOnInit() {
  }

  onItemGroupingsClick() {
    this.itemGroupingsVisible = false;
    setTimeout(() => {
      this.itemGroupingsVisible = true;
    }, 200);
  }

  onItemGroupingsChanged(e) {
    //console.dir(e); //!!!
    console.dir(this.itemGroupingIds); //!!!
  }

  onItemGroupingsHidden() {
    this.itemGroupingsVisible = false;
  }
}
