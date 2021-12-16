import { Component, EventEmitter, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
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

  constructor(private autocountFacade: AutocountFacade, private stateService: StateService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches.filter((s) => s.isDone && s.isRepeatable))
    );

    this.allDrawings$ = this.stateService.allDrawings$.pipe(
      map((drawings) => drawings.filter((d) => d.isDigitalDrawing))
    );
  }

  onCancel() {
    this.reset();
  }

  onSearch() {
    this.reset();
  }

  private reset() {
    this.close.emit();
  }
}
