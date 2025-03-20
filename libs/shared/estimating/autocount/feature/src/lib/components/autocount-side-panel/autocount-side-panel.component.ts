import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, Subject, combineLatest } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { AutocountFeatureFlags } from '../../../../../autocount-feature-flags';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { StateService } from '../../application-services/state.service';

export const AUTOCOUNT_POLL_INTERVAL_MS = 4000;

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
  standalone: false,
})
export class AutoCountSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<{ searchId: string; subSearchId?: string }>();
  @Output() newSearchClicked = new EventEmitter();
  @Output() repeatSearchClicked = new EventEmitter();
  private url: string;
  private reloadTimeoutId = -1;
  patternDataUrls = [];
  private drawingRotation: number;

  private readonly unsubscribe = new Subject<void>();

  searchResults$: Observable<SearchResult[]>;
  automatedSearchResults: SearchResult[] = [];
  customSearchResults: SearchResult[] = [];
  doneAndRepeatableSearches$: Observable<SearchResult[]>;
  targetDrawings$: Observable<Drawing[]>;
  selectedSearches: SearchResult[] = [];
  searches: SearchResult[] = [];
  enableAISymbolSuggestion = this.featureFlagsApi.getFlagStatus(
    AutocountFeatureFlags.TruEst_LC_2DCanvas_AISymbolSuggestion
  )();

  constructor(
    private autocountFacade: AutocountFacade,
    private autoCountImageService: AutocountImageService,
    private featureFlagsApi: FeatureFlagsApi,
    private searchResultService: SearchResultService,
    private stateService: StateService
  ) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;

    this.autocountFacade.activeDrawingSearches$.pipe(takeUntilDestroyed()).subscribe((searches) => {
      this.automatedSearchResults = Array.isArray(searches)
        ? searches
            .filter((search) => Boolean(search?.isAutomated))
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        : [];
      this.customSearchResults = Array.isArray(searches)
        ? searches.filter((search) => !Boolean(search?.isAutomated))
        : [];
    });

    this.doneAndRepeatableSearches$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches?.filter((search) => search && search.isDone && search.isRepeatable))
    );

    this.targetDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allActiveDrawings$]).pipe(
      filter(([activeDrawing, _]) => Boolean(activeDrawing)),
      map(([activeDrawing, allActiveDrawings]) =>
        allActiveDrawings.filter((d) => d.isDigitalDrawing && d.id !== activeDrawing.id)
      )
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  ngOnInit(): void {
    this.stateService.activeDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      this.drawingRotation = drawing?.rotation ?? 0;
      this.generatePatternDataUrlForAllSearches(this.searches, drawing?.pngPath);
      const url = drawing?.pngPath;
      if (url === this.url) {
        return;
      }

      this.url = url;
      this.autocountFacade.loadSearchResults(this.url);
    });

    this.searchResults$.pipe(takeUntil(this.unsubscribe)).subscribe((searches) => {
      this.searches = searches;
      this.generatePatternDataUrlForAllSearches(this.searches, this.url);

      this.reloadPendingSearches(searches);
      this.restoreSelectedItems(searches);
    });
  }

  private generatePatternDataUrlForAllSearches(searches: SearchResult[], url: string) {
    if (Array.isArray(searches) && searches.length > 0 && searches[0].url === url) {
      searches.forEach((search) => this.generatePatternDataUrl(search, undefined));
    }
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
      this.showAutoCountSearchResult.emit({ searchId: searchResult.searchId });
    }
  }

  onShowSubSearchResult(searchId: string, subSearchResult: SearchResult) {
    if (subSearchResult.isDone) {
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
    this.patternDataUrls[search?.searchId] = await this.autoCountImageService.generatePatternDataUrl(
      search,
      subSearchId,
      this.drawingRotation
    );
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

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  onSuggestSymbolClicked() {
    this.autocountFacade.drawAISymbolRequest();
  }
}
