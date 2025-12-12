import { Component, computed, effect, EventEmitter, Output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountAICategory, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';
import { ScheduleCategory} from '@hcworkspace/shared/estimating/schedules/model';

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
  autocountAICategoryValues = Object.values(AutocountAICategory);
  autoCountIndexMap = new Map<string, number>(
    this.autocountAICategoryValues.map((val, index) => [val, index])
  );

  readonly automatedSearchResults = computed(() => {
    return (
      this.searches()
        ?.filter((search) => Boolean(search.isAutomated))
        .sort((a, b) => (a.name || '').localeCompare(b.name || '')) || []
    )
      .reduce((groups, search) => {
        const category = search.autoDetectionCategory || AutocountAICategory.OldAutomatedSearch;

        let existingGroup = groups.find((group) => group.category.toLowerCase() === category.toLowerCase());
        if (!existingGroup) {
          existingGroup = {
            category: category,
            categoryLabel: this.translateAutoDetectionCategory(category as AutocountAICategory) || this.translateScheduleAutoDetectionCategory(category as ScheduleCategory),
            searches: [],
          };
          groups.push(existingGroup);
        }

        existingGroup.searches.push(search);

        return groups;
      }, [] as SearchGroup[])
      .sort((a, b) => {
        // Check if the categories exist in our Autocount Map
        const indexA = this.autoCountIndexMap.get(a.category);
        const indexB = this.autoCountIndexMap.get(b.category);

        // Helper booleans (Check strictly against undefined because index 0 is valid)
        const isA_Auto = indexA !== undefined;
        const isB_Auto = indexB !== undefined;

        // CASE 1: Both are Autocount Categories
        // Sort by the Enum Index (Definition Order)
        if (isA_Auto && isB_Auto) {
          return indexA! - indexB!;
        }
        
        // CASE 2: Only A is Autocount
        // A comes first
        if (isA_Auto) return -1;

        // CASE 3: Only B is Autocount
        // B comes first
        if (isB_Auto) return 1;

        // CASE 4: Both are Schedule Categories (or other)
        // Sort Alphabetically
        return a.category.localeCompare(b.category);

      });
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

  readonly enableAISymbolSuggestion = this.sharedGraphicalTakeoffFeatures.aiSymbolSuggestion();

  constructor(
    private autocountFacade: AutocountFacade,
    private autoCountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi,
    private translocoService: TranslocoService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures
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

  onSuggestSymbolClicked() {
    this.autocountFacade.drawAISymbolRequest();
  }

  onToggleEditingSearchName(isEditing: boolean, searchId: string) {
    this.currentlyEditingSearchId.set(isEditing ? searchId : undefined);
  }

  private translateAutoDetectionCategory(category: AutocountAICategory): string {
    switch (category) {
      case AutocountAICategory.OutletsAndReceptacles:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.OutletsAndReceptacles`);
      case AutocountAICategory.SwitchesAndSensors:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.SwitchesAndSensors`);
      case AutocountAICategory.OldAutomatedSearch:
        return this.translocoService.translate(`${featureScopeName}.panel.AISymbolRecognition`);
      case AutocountAICategory.Communications:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.Communications`);
      case AutocountAICategory.FireAlarm:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.FireAlarm`);
      case AutocountAICategory.LightingFixtures:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.LightingFixtures`);
      case AutocountAICategory.MotorizedAndHVACEquipment:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.MotorizedAndHVACEquipment`);
      case AutocountAICategory.MotorsAndControls:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.MotorsAndControls`);
      case AutocountAICategory.PowerDistributionEquipment:
        return this.translocoService.translate(`${featureScopeName}.aiSymbolRequest.PowerDistributionEquipment`);
      default:
        return '';
    }
  }

   private translateScheduleAutoDetectionCategory(category: ScheduleCategory): string {
    const translatedCategory = this.translocoService.translate(`${featureScopeName}.scheduleCategories.${category}`);

    return !!translatedCategory ? translatedCategory : this.translocoService.translate(`${featureScopeName}.scheduleCategories.uncategorized`);
  }
}

class SearchGroup {
  category: AutocountAICategory | ScheduleCategory;
  categoryLabel: string;
  searches: SearchResult[];
}
