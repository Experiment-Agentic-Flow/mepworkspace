import { Component, OnInit, Input } from '@angular/core';
import { Observable } from 'rxjs';
import { Drawing } from '../../+state/drawings.reducer';

@Component({
  selector: 'mep-drawings-list',
  templateUrl: './drawing-list.component.html',
  styleUrls: ['./drawing-list.component.scss']
})
export class DrawingListComponent implements OnInit {
  
  constructor() {}
  
  @Input() 
  set data(data: Observable<Drawing[]>) {

    data.map(d => d.map(x => new DrawingViewModel(x))).subscribe(data => this._data = data);
  }

  ngOnInit() { }
  
  private _data: DrawingViewModel[];
}

class DrawingViewModel {
  
  constructor(private drawing: Drawing) { }

  get thumbnailPath(): any {
    return this.drawing.revisions.length > 0 ? this.drawing.revisions[0].thumbPath : ''
  }

  get name() { return this.drawing.name; }
  set name(name: string) {
    this.drawing.name = name; 
  }

  get type(): any {
    return this.drawing.drawingType;
  }
  
  get scale(): any {
    return this.drawing.scale ? this.drawing.scale.name : "No scale selected";
  }

  get uploadedDate(): any {
    return (this.drawing.revisions && this.drawing.revisions.length > 0) ? this.drawing.revisions[0].uploadedDate : ""
  }
}
