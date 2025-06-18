import { Component, computed, effect, EventEmitter, Output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountAICategory, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@ngneat/transloco';
import { AutocountFeatureFlags } from '../../../../../autocount-feature-flags';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { SearchResultService } from '../../application-services/search-result.service';
import { featureScopeName } from '../../transloco.scope';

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

  readonly currentlyEditingSearchId = signal<string>(undefined);

  patternDataUrls = [];

  readonly searches = this.autocountFacade.activeDrawingSearches;

  readonly automatedSearchResults = computed(() => {
    return (
      this.searches()
        ?.filter((search) => Boolean(search.isAutomated))
        .sort((a, b) => (a.name || '').localeCompare(b.name || '')) || []
    ).reduce((groups, search) => {
      const category = search.autoDetectionCategory || AutocountAICategory.OldAutomatedSearch;

      let existingGroup = groups.find((group) => group.category === category);
      if (!existingGroup) {
        existingGroup = {
          category: category,
          categoryLabel: this.translateAutoDetectionCategory(category),
          searches: [],
        };
        groups.push(existingGroup);
      }

      existingGroup.searches.push(search);

      return groups;
    }, [] as SearchGroup[]);
  });

  readonly customSearchResults = computed(() => {
    const customSearches = this.searches()?.filter((search) => !Boolean(search?.isAutomated)) || [];

    if (customSearches.length === 0) {
      return [];
    }

    const customSearchGroup: SearchGroup[] = [
      {
        category: AutocountAICategory.Undefined,
        categoryLabel: this.translocoService.translate(`${featureScopeName}.panel.customAutoCounts`),
        searches: customSearches,
      },
    ];

    return customSearchGroup;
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
    private searchResultService: SearchResultService,
    private translocoService: TranslocoService
  ) {
    effect(() => {
      const searches = this.searches();
      if (Array.isArray(searches) && searches.length > 0) {
        searches.forEach((search) => {
          this.generatePatternDataUrl(search);
          if (search.subSearches?.length > 0) {
            const subSearches = search.subSearches;
            subSearches.forEach((subSearch) => {
              this.generatePatternDataUrl(subSearch);
            });
          }
        });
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

  private async generatePatternDataUrl(search: SearchResult) {
    const selectedDrawing = this.drawingsApi.selectedDrawing();
    if (!selectedDrawing) {
      return;
    }

    this.patternDataUrls[search?.searchId] = await this.autoCountImageService.generatePatternDataUrl(
      search,
      selectedDrawing.rotation
    );
  }

  getSearchTitle(searchResult: SearchResult) {
    return this.searchResultService.getSearchTitle(searchResult);
  }

  onSuggestSymbolClicked() {
    this.autocountFacade.drawAISymbolRequest();
  }

  onToggleEditingSearchName(isEditing: boolean, searchId: string) {
    this.currentlyEditingSearchId.set(isEditing ? searchId : undefined);
  }

  private translateAutoDetectionCategory(category: AutocountAICategory): string {
    switch (category) {
      case AutocountAICategory.ReceptacleRecognition:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.OutletsAndReceptacles`);
      case AutocountAICategory.SwitchRecognition:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.SwitchesAndSensors`);
      case AutocountAICategory.OldAutomatedSearch:
        return this.translocoService.translate(`${featureScopeName}.panel.AISymbolRecognition`);
      default:
        return '';
    }
  }
}

class SearchGroup {
  category: AutocountAICategory;
  categoryLabel: string;
  searches: SearchResult[];
}
