import { Component, OnInit } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// TODO: Move to persist models
export interface ScheduleItem {
  id: string;
  symbol: string;
  description: string;
  itemType: string;
  labor: number;
  price: number;
  measureType: string;
}

@Component({
  selector: 'mep-scheduleitems-list',
  templateUrl: './scheduleitems-list.component.html',
  styleUrls: ['./scheduleitems-list.component.scss']
})
export class ScheduleItemsListComponent implements OnInit {
  showBusy$ = new BehaviorSubject(false);
  public dataSource$: BehaviorSubject<ScheduleItem[]>;

  constructor() {
    const emptySi: ScheduleItem[] = [];
    this.dataSource$ = new BehaviorSubject(emptySi);
    this.addNewRow();
  }

  ngOnInit() {
  }

  onEditorPreparing(e) {
    if (e.parentType === 'dataRow') {
      switch (e.dataField) {
        case 'symbol':
          e.editorOptions.maxLength = 20;
          break;

        case 'description':
        case 'itemType':
          e.editorOptions.maxLength = 100;
          break;
      }
    }
  }

  addNewRow() {
    const newData: ScheduleItem = {
      id: '',
      symbol: '',
      description: '',
      itemType: '',
      labor: 0.000,
      price: 0.00,
      measureType: 'Count-based'
    };
    const si = this.dataSource$.value;
    si.push(newData);
    this.dataSource$.next([...si]);
  }
}