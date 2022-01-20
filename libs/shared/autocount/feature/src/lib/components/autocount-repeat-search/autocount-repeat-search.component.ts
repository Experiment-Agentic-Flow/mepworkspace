import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { DxListComponent } from 'devextreme-angular';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-repeat-search',
  templateUrl: './autocount-repeat-search.component.html',
  styleUrls: ['./autocount-repeat-search.component.scss'],
})
export class AutocountRepeatSearchComponent {
  @ViewChild('searchesList') searchesList: DxListComponent;
  @ViewChild('drawingsList') drawingsList: DxListComponent;

  @Output() repeatSearch = new EventEmitter();
  @Output() close = new EventEmitter();

  searchResults$: Observable<SearchResult[]>;
  allDrawings$: Observable<Drawing[]>;

  constructor(private autocountFacade: AutocountFacade, private stateService: StateService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches.filter((s) => s.isDone && s.isRepeatable))
    );

    this.allDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allDrawings$]).pipe(
      map(([activeDrawing, allDrawings]) => allDrawings.filter((d) => d.isDigitalDrawing && d.id !== activeDrawing.id))
    );
  }

  onCancel() {
    this.reset();
  }

  onSearch() {
    const searchIds = this.searchesList.selectedItemKeys.map((id) => id);
    const targets: { fileUrl: string }[] = this.drawingsList.selectedItemKeys.map((url) => {
      return {
        fileUrl: url,
      };
    });
    this.autocountFacade.repeatSearches(searchIds, targets);

    this.reset();
  }

  private reset() {
    this.searchesList.selectedItemKeys = [];
    this.drawingsList.selectedItemKeys = [];

    this.close.emit();
  }
}
