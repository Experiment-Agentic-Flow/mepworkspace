import { Component, Input, OnInit, EventEmitter, Output, SimpleChanges, OnChanges } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-drawing-selection',
  templateUrl: './drawing-selection.component.html',
  styleUrls: ['./drawing-selection.component.scss'],
})
export class DrawingSelectionComponent implements OnInit, OnChanges {
  @Input() selectedDrawingId: string;
  @Input() isDisabled;
  @Output() selectedDrawingIdChange = new EventEmitter<string>();
  @Output() drawingSelectionChanged = new EventEmitter<any>();
  drawingSearchText = '';
  selectedDrawing: any;
  allDrawings: any[];
  drawings: any[];

  constructor(
    private drawingsFacade: DrawingsFacade
  ) {}

  ngOnInit() {
    this.drawingsFacade.allActiveDrawings$
      .pipe(take(1))
      .subscribe((drawings) => {
        this.drawings = drawings;
        this.allDrawings = drawings;
        this.allDrawings.some((drawing) =>
          drawing.id === this.selectedDrawingId ? (this.selectedDrawing = drawing) : null
        );
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    const selectedDrawingId = changes.selectedDrawingId?.currentValue;
    
    if (selectedDrawingId) {
      this.selectedDrawing = this.allDrawings?.find(drawing => drawing.id === selectedDrawingId) ?? { name: selectedDrawingId } as Drawing;
    }
  }

  onSelectedDrawingChanged(newSelection) {
    this.selectedDrawingId = newSelection.id;
    this.selectedDrawingIdChange.emit(this.selectedDrawingId);
    this.drawingSelectionChanged.emit(newSelection);
  }

  handleDrawingSearch(searchText) {
    this.drawingSearchText = searchText;
    this.filterDrawings(searchText);
  }

  clearDrawingSearch() {
    this.drawingSearchText = '';
    this.filterDrawings('');
  }

  onCloseDrawingSelect() {
    this.clearDrawingSearch();
  }

  filterDrawings(searchText: string) {
    let sortedFiltered = [];
    if (this.allDrawings && this.allDrawings.length > 0) {
      if (searchText === '') {
        sortedFiltered = this.allDrawings;
      } else {
        sortedFiltered = this.allDrawings.filter((drawing) =>
          drawing.name.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      sortedFiltered = sortedFiltered.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
    }
    this.drawings = sortedFiltered;
  }
}
