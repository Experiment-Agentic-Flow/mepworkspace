import { Component, OnInit, Input } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListViewModel } from './drawing-list.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  
  constructor() {}
  
  get drawing() {
    return [];
  }

  @Input() 
  set drawings(drawings: Drawing[]) {
    this._drawings = drawings.map(x => new DrawingListViewModel(x));
  }

  ngOnInit() { }

  private _drawings: DrawingListViewModel[];
}


