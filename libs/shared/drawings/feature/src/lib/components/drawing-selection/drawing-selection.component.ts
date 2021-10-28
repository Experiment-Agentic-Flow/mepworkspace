import { Component, Input, OnInit, EventEmitter, Output } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-drawing-selection',
  templateUrl: './drawing-selection.component.html',
  styleUrls: ['./drawing-selection.component.scss'],
})
export class DrawingSelectionComponent implements OnInit {
  @Input() selectedDrawingId: string;
  @Input() isDisabled;
  @Output() selectedDrawingIdChange = new EventEmitter<string>();
  @Output() drawingSelectionChanged = new EventEmitter<any>();
  drawingSearchText = '';
  selectedDrawing: any;
  allDrawings: any[];
  drawings: any[];
  allScales: any[] = [];
  enableNewScales$ = this.stateService.enableNewScales$;

  constructor(
    private translocoService: TranslocoService,
    private drawingsFacade: DrawingsFacade,
    private stateService: StateService
  ) {}

  ngOnInit() {
    combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.allScales$])
      .pipe(take(1))
      .subscribe(([drawings, scales]) => {
        this.drawings = drawings;
        this.allDrawings = drawings;
        this.allScales = scales;
        this.allDrawings.some((drawing) =>
          drawing.id === this.selectedDrawingId ? (this.selectedDrawing = drawing) : null
        );
      });
  }

  getScaleStringById(scaleId) {
    const foundScale = this.allScales.find((x) => x.id === scaleId);
    if (foundScale) {
      return foundScale.name;
    }
    return this.translocoService.translate('takeoff.drawingScale.noScale');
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
      // Now manually reorder "No Drawing" to the head/top of the list
      const ndIndex = sortedFiltered.findIndex((drawing) => drawing.order === 1000000);
      if (ndIndex > -1) {
        sortedFiltered.unshift(sortedFiltered[ndIndex]);
        sortedFiltered.splice(ndIndex + 1, 1);
      }
    }
    this.drawings = sortedFiltered;
  }
}
