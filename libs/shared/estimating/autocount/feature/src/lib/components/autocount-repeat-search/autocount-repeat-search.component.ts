import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-repeat-search',
  templateUrl: './autocount-repeat-search.component.html',
  styleUrls: ['./autocount-repeat-search.component.scss'],
})
export class AutocountRepeatSearchComponent {
  @Output() repeatSearch = new EventEmitter();
  @Output() close = new EventEmitter();

  searchResults$: Observable<SearchResult[]>;
  allDrawings$: Observable<Drawing[]>;

  selectedSearches: Set<string>;
  selectedDrawings: Set<string>;

  constructor(
    private autocountFacade: AutocountFacade,
    private stateService: StateService,
    private searchResultService: SearchResultService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches.filter((s) => s.isDone && s.isRepeatable))
    );

    this.allDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allDrawings$]).pipe(
      filter(([activeDrawing, _]) => Boolean(activeDrawing)),
      map(([activeDrawing, allDrawings]) =>
        allDrawings.filter((d) => d.isDigitalDrawing && d.pngPath && d.id !== activeDrawing.id)
      )
    );

    this.selectedSearches = new Set([]);
    this.selectedDrawings = new Set([]);
  }

  onCancel() {
    this.reset();
  }

  onSearch() {
    const targets: { fileUrl: string }[] = Array.from(this.selectedDrawings).map((url) => {
      return {
        fileUrl: url,
      };
    });
    this.autocountFacade.repeatSearches([...this.selectedSearches.values()], targets);

    this.reset();
  }

  private reset() {
    this.selectedSearches.clear();
    this.selectedDrawings.clear();

    this.close.emit();
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  onSearchResultItemClicked(item: SearchResult) {
    if (this.selectedSearches.has(item.searchId)) {
      this.selectedSearches.delete(item.searchId);
    } else {
      this.selectedSearches.add(item.searchId);
    }
  }

  onDrawingItemClicked(drawing: Drawing) {
    if (this.selectedDrawings.has(drawing.pngPath)) {
      this.selectedDrawings.delete(drawing.pngPath);
    } else {
      this.selectedDrawings.add(drawing.pngPath);
    }
  }
}
