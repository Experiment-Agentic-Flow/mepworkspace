import { Component, OnInit, Input } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListViewModel } from './drawing-list.model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  private _drawings: DrawingListViewModel[];

  @Input() 
  set drawings(drawings: Drawing[]) {
    this._drawings = drawings.map(x => new DrawingListViewModel(x));
  }

  constructor() {}

  ngOnInit() { }
}


