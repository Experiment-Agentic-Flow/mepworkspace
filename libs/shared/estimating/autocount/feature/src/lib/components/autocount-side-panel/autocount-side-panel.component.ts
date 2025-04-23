import { Component, computed, effect, EventEmitter, Output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AutocountFeatureFlags } from '../../../../../autocount-feature-flags';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';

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

  readonly doneAndRepeatableSearches = computed(() =>
    this.searches()?.filter((search) => search && search.isDone && search.isRepeatable)
  );

  private readonly allActiveDrawings = toSignal(this.drawingsApi.allActiveDrawings$);

  readonly targetDrawings = computed(() => {
    const selectedDrawingId = this.drawingsApi.selectedDrawing()?.id;
    return this.allActiveDrawings().filter((d) => d.isDigitalDrawing && d.id !== selectedDrawingId);
  });

  readonly enableAISymbolSuggestion = this.featureFlagsApi.getFlagStatus(
    AutocountFeatureFlags.TruEst_LC_2DCanvas_AISymbolSuggestion
  )();

  constructor(
    private autocountFacade: AutocountFacade,
    private autoCountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi,
    private featureFlagsApi: FeatureFlagsApi,
    private searchResultService: SearchResultService
  ) {
    effect(() => {
      const searches = this.searches();
      if (Array.isArray(searches) && searches.length > 0) {
        searches.forEach((search) => this.generatePatternDataUrl(search, undefined));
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
    const selectedDrawing = this.drawingsApi.selectedDrawing();
    if (!selectedDrawing) {
      return;
    }

    this.patternDataUrls[search?.searchId] = await this.autoCountImageService.generatePatternDataUrl(
      search,
      subSearchId,
      selectedDrawing.rotation
    );
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  onSuggestSymbolClicked() {
    this.autocountFacade.drawAISymbolRequest();
  }
}
