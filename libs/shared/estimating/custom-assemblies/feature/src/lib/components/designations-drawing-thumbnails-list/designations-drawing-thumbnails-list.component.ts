import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-designations-drawing-thumbnails-list',
  templateUrl: './designations-drawing-thumbnails-list.component.html',
  styleUrls: ['./designations-drawing-thumbnails-list.component.scss'],
  imports: [DxListModule, CommonModule],
  providers: [],
})
export class DesignationsDrawingThumbnailsListComponent implements OnInit {

  @Output() selectedDrawingChanged = new EventEmitter<Drawing | null>();


  drawings: Drawing[] = [];
  drawings$: Observable<Drawing[]>;
  constructor(private drawingsFacade: DrawingsFacade) {}

  ngOnInit() {
    this.drawings$ = this.drawingsFacade.currentActiveDrawings$.pipe(
      map((activeDrawings) => {
        const filteredResults = [...activeDrawings.filter((d) => d.isDigitalDrawing || (!d.imagePath && !d.pngPath))];
        return filteredResults.sort((a, b) => {
          // If both have numberText, compare by numberText
          if (a.numberText && b.numberText) {
            return a.numberText.localeCompare(b.numberText);
          }
          // If only a has numberText, a comes first
          if (a.numberText && !b.numberText) {
            return -1;
          }
          // If only b has numberText, b comes first
          if (!a.numberText && b.numberText) {
            return 1;
          }
          // If neither has numberText, compare by name and page number
          return 0;
        });
      })
    );
  }

  onSelectionChanged(e: any) {
    const selectedDrawing = e.addedItems[0] as Drawing;
    this.selectedDrawingChanged.emit(selectedDrawing);
  }
}


