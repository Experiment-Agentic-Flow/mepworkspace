import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
})
export class AutoCountSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<SearchResult>();
  @Output() newSearchClicked = new EventEmitter();

  private url: string;
  private reloadTimeoutId = -1;
  private patternDataUrls = [];

  private readonly unsubscribe = new Subject();

  searchResults$: Observable<SearchResult[]>;

  constructor(
    private autocountFacade: AutocountFacade,
    private stateService: StateService,
    private cropImageService: CropImageService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    this.stateService.activeDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      const url = drawing?.rasterImagePath;
      if (url === this.url) {
        return;
      }

      this.url = url;
      this.autocountFacade.loadSearchResults(this.url);
    });

    this.searchResults$.pipe(takeUntil(this.unsubscribe)).subscribe((searches) => {
      if (Array.isArray(searches)) {
        searches.forEach((search) => this.generatePatternDataUrl(search));
      }

      this.reloadPendingSearches(searches);
    });
  }

  private reloadPendingSearches(searches: SearchResult[]) {
    if (!Array.isArray(searches)) {
      return;
    }

    const anyPending = searches.some((search) => {
      if (!search) {
        return false;
      }

      if (!search.isAbandoned && !search.isDone) {
        return true;
      }

      return search.subSearches?.some((subSearch) => !subSearch.isAbandoned && !subSearch.isDone);
    });
    if (!anyPending) {
      return;
    }

    const url = this.url;

    window.clearTimeout(this.reloadTimeoutId);
    this.reloadTimeoutId = window.setTimeout(() => {
      if (this.url !== url) {
        // drawing changed
        return;
      }

      this.autocountFacade.loadSearchResults(url);
    }, 4000);
  }

  onPanelClosed() {
    this.cancelForm();
  }

  private cancelForm() {
    this.autoCountPanelCancelled.emit();
  }

  onNewSearchClicked() {
    this.newSearchClicked.emit();
  }

  onShowSearchResult(searchResult: SearchResult) {
    searchResult.matches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));
    searchResult.matches.forEach((match) => (match.selected = true));

    searchResult.matches.forEach((match) => {
      const patternSearchAreaArray = [
        {
          patternHeight: match.height,
          patternWidth: match.width,
          patternX: match.centerX,
          patternY: match.centerY,
        },
      ] as PatternSearchArea[];
      this.cropImageService.getDataUrls(patternSearchAreaArray, searchResult.url, 50).then((item) => {
        match.imgDataURL = item[0];
      });
    });

    this.showAutoCountSearchResult.emit(searchResult);
  }

  private generatePatternDataUrl(search: SearchResult): void {
    if (!search || !search.url || !search.matches || search.matches.length < 1) {
      return;
    }

    const match = search.matches.reduce((maxConfidenceMatch, currentMatch) => {
      return maxConfidenceMatch.confidence > currentMatch.confidence ? maxConfidenceMatch : currentMatch;
    });

    const area = <PatternSearchArea>{
      patternWidth: search.width,
      patternHeight: search.height,
      patternX: match.centerX,
      patternY: match.centerY,
    };

    this.cropImageService.getDataUrls([area], search.url, 0).then((imageUrls) => {
      this.patternDataUrls[search.searchId] = imageUrls[0];
    });
  }
}
