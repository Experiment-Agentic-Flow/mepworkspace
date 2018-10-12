import { Component, OnInit, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListViewModel } from './drawing-list.model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  
  constructor() {}
  
  @Input() 
  set data(data: Observable<Drawing[]>) {

    data.map(d => d
        .map(x => new DrawingListViewModel(x)))
        .subscribe(data => this._data = data);
  }

  ngOnInit() { }

  private _data: DrawingListViewModel[];
}


