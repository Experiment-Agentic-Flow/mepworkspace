import { Component, computed, effect, EventEmitter, Output } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { combineLatest, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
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
export class AutoCountSidePanelComponent {
  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<{ searchId: string; subSearchId?: string }>();
  @Output() newSearchClicked = new EventEmitter();
  @Output() repeatSearchClicked = new EventEmitter();

  patternDataUrls = [];
  private drawingRotation: number;

  readonly searches = this.autocountFacade.activeDrawingSearches;
  readonly automatedSearchResults = computed(() => {
    return (
      this.searches()
        ?.filter((search) => Boolean(search?.isAutomated))
        .sort((a, b) => (a.name || '').localeCompare(b.name || '')) || []
    );
  });
  readonly customSearchResults = computed(() => {
    return this.searches()?.filter((search) => !Boolean(search?.isAutomated)) || [];
  });
  doneAndRepeatableSearches$: Observable<SearchResult[]>;
  targetDrawings$: Observable<Drawing[]>;
  selectedSearches: SearchResult[] = [];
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
    this.doneAndRepeatableSearches$ = this.autocountFacade.activeDrawingSearches$.pipe(
      map((searches) => searches?.filter((search) => search && search.isDone && search.isRepeatable))
    );

    this.targetDrawings$ = combineLatest([this.stateService.activeDrawing$, this.stateService.allActiveDrawings$]).pipe(
      filter(([activeDrawing, _]) => Boolean(activeDrawing)),
      map(([activeDrawing, allActiveDrawings]) =>
        allActiveDrawings.filter((d) => d.isDigitalDrawing && d.id !== activeDrawing.id)
      )
    );

    this.stateService.activeDrawing$.pipe(takeUntilDestroyed()).subscribe((drawing) => {
      this.drawingRotation = drawing?.rotation ?? 0;
    });

    effect(() => {
      const searches = this.searches();
      if (Array.isArray(searches) && searches.length > 0) {
        searches.forEach((search) => this.generatePatternDataUrl(search, undefined));
      }
    });

    effect(() => {
      const searches = this.searches();
      const selectedItemsClone = [...this.selectedSearches];
      this.selectedSearches = [];
      selectedItemsClone.forEach((item) => {
        const searchResult = searches.find((result) => result.searchId === item.searchId);
        if (searchResult) {
          this.selectedSearches.push(searchResult);
        }
      });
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
