import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { PatternSearchArea, SearchResult } from '@hcworkspace/shared/autocount/model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import { StateService } from '../../application-services/state.service';

export const AUTOCOUNT_POLL_INTERVAL_MS = 4000;

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
})
export class AutoCountSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<{ searchId: string; subSearchId?: string }>();
  @Output() newSearchClicked = new EventEmitter();
  @Output() repeatSearchClicked = new EventEmitter();
  private url: string;
  private reloadTimeoutId = -1;
  private patternDataUrls = [];

  private readonly unsubscribe = new Subject();

  searchResults$: Observable<SearchResult[]>;
  doneAndRepeatableSearches$: Observable<SearchResult[]>;
  targetDrawings$: Observable<Drawing[]>;
  selectedSearches: SearchResult[] = [];

  constructor(
    private autocountFacade: AutocountFacade,
    private stateService: StateService,
    private cropImageService: CropImageService,
    private translocoService: TranslocoService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.doneAndRepeatableSearches$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches?.filter((search) => search && search.isDone && search.isRepeatable))
    );

    this.targetDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allDrawings$]).pipe(
      map(([activeDrawing, allDrawings]) => allDrawings.filter((d) => d.isDigitalDrawing && d.id !== activeDrawing.id))
    );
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
      this.restoreSelectedItems(searches);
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
    }, AUTOCOUNT_POLL_INTERVAL_MS);
  }

  private restoreSelectedItems(searches: SearchResult[]) {
    const selectedItemsClone = [...this.selectedSearches];
    this.selectedSearches = [];
    selectedItemsClone.forEach((item) => {
      const searchResult = searches.find((result) => result.searchId === item.searchId);
      if (searchResult) {
        this.selectedSearches.push(searchResult);
      }
    });
  }

  onPanelClosed() {
    this.autoCountPanelCancelled.emit();
  }

  onNewSearchClicked() {
    this.newSearchClicked.emit();
  }

  onShowSearchResult(searchResult: SearchResult) {
    if (searchResult.isDone) {
      searchResult.matches.forEach((match) => {
        const patternSearchAreaArray = [
          {
            patternHeight: match.height,
            patternWidth: match.width,
            patternX: match.centerX,
            patternY: match.centerY,
          },
        ] as PatternSearchArea[];
        this.cropImageService.getDataUrls(patternSearchAreaArray, searchResult.url, 100).then((item) => {
          match.imgDataURL = item[0];
        });
      });

      this.showAutoCountSearchResult.emit({ searchId: searchResult.searchId });
    }
  }

  onShowSubSearchResult(searchId: string, subSearchResult: SearchResult) {
    if (subSearchResult.isDone) {
      subSearchResult.matches.forEach((match) => {
        if (!match.imgDataURL) {
          const patternSearchAreaArray = [
            {
              patternHeight: match.height,
              patternWidth: match.width,
              patternX: match.centerX,
              patternY: match.centerY,
            },
          ] as PatternSearchArea[];
          this.cropImageService.getDataUrls(patternSearchAreaArray, subSearchResult.url, 100).then((item) => {
            match.imgDataURL = item[0];
          });
        }
      });

      this.showAutoCountSearchResult.emit({ searchId: searchId, subSearchId: subSearchResult.searchId });
    }
  }

  deleteSearchResult(searchId: string) {
    this.autocountFacade.deletePatternSearch(searchId);
  }

  deleteSubSearchResult(searchId: string, subSearchId: string): void {
    this.autocountFacade.deletePatternSubSearch(searchId, subSearchId);
  }

  onRepeatSearchClicked() {
    this.repeatSearchClicked.emit();
  }

  async generatePatternDataUrl(search: SearchResult, subSearchId?: string) {
    this.patternDataUrls[search?.searchId] = await this.cropImageService.generatePatternDataUrl(search, subSearchId);
  }

  onSelectionChanged(e) {
    if (e.addedItems.length > 0) {
      if (this.selectedSearches.findIndex((item) => item.searchId === e.addedItems[0].searchId) === -1) {
        this.selectedSearches.push(e.addedItems[0]);
      }
    } else if (e.removedItems.length > 0) {
      this.selectedSearches.forEach((item, index) => {
        if (item.searchId === e.removedItems[0].searchId) {
          this.selectedSearches.splice(index, 1);
        }
      });
    }
  }

  getSearchTitle(searchResult: SearchResult): string {
    if (!searchResult) {
      return '';
    }

    if (searchResult.name && searchResult.name.length > 0) {
      return searchResult.name;
    }

    if (!searchResult.startDate) {
      return '';
    }

    return this.formatDate(searchResult.startDate + 'Z');
  }

  private formatDate(date: string): string {
    const dateOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    } as Intl.DateTimeFormatOptions;

    const activeLang = this.translocoService.getActiveLang();
    const value = new Intl.DateTimeFormat(activeLang, dateOptions).format(new Date(date));
    return value;
  }
}
