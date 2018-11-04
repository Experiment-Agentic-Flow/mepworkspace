import { Component, OnInit, Input } from '@angular/core';
import { Drawing } from '../../+state/drawings.reducer';
import { DrawingListViewModel } from './drawing-list.model';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  drawingModelList: DrawingListViewModel[];

  @Input() 
  set drawings(drawings: Drawing[]) {
    this.drawingModelList = drawings.map(x => new DrawingListViewModel(x));
  }

  constructor() {}

  ngOnInit() { }
}


