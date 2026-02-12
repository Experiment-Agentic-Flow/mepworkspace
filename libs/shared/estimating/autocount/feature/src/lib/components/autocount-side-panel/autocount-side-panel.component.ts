import { Component, computed, effect, EventEmitter, Output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountAICategory, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoService } from '@jsverse/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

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
  readonly autocountAICategoryValues = Object.values(AutocountAICategory);
  readonly autoCountIndexMap = new Map<string, number>(
    this.autocountAICategoryValues.map((val, index) => [val, index])
  );

  // Category display order for side panel
  private readonly categoryOrder = [
    AutocountAICategory.OutletsAndReceptacles,
    AutocountAICategory.SwitchesAndSensors,
    ScheduleCategory.ScheduleLightingFixtures, // Lighting Fixtures
    AutocountAICategory.LightingFixtures, // Emergency and Exit Sign Fixtures
    AutocountAICategory.FireAlarm,
    ScheduleCategory.Security,
    AutocountAICategory.Communications,
    AutocountAICategory.MotorsAndControls,
    AutocountAICategory.MotorizedAndHVACEquipment,
    AutocountAICategory.PowerDistributionEquipment,
    ScheduleCategory.ConduitsAndRaceways,
    ScheduleCategory.Pipes,
    ScheduleCategory.PipeFittings,
    ScheduleCategory.Ducts,
    ScheduleCategory.DuctFittings,
    ScheduleCategory.Valves,
    ScheduleCategory.Dampers,
    ScheduleCategory.TrapsAndDrains,
    ScheduleCategory.ControlsAndSensors,
    ScheduleCategory.PlumbingFixtures,
    ScheduleCategory.TerminalUnits,
    ScheduleCategory.FireProtectionSystems,
    ScheduleCategory.MechanicalEquipment,
    ScheduleCategory.TanksAndStorage,
    ScheduleCategory.Insulation,
    AutocountAICategory.OldAutomatedSearch,
  ];

  private readonly categoryOrderMap = new Map<string, number>(
    this.categoryOrder.map((category, index) => [category, index])
  );

  readonly automatedSearchResults = computed(() => {
    const groups = (this.searches()?.filter((search) => Boolean(search.isAutomated)) || [])
      .reduce((groups, search) => {
        let category = search.autoDetectionCategory || AutocountAICategory.OldAutomatedSearch;

        // SwitchesAndSensors and OutletsAndReceptacles have different enum values between ScheduleCategory and AutocountAICategory
        // Squash here for grouping purposes while maintaining compatibility with both enums
        if (category === ScheduleCategory.SwitchesAndSensors) {
          category = AutocountAICategory.SwitchesAndSensors;
        }

        if (category === ScheduleCategory.OutletsAndReceptacles) {
          category = AutocountAICategory.OutletsAndReceptacles;
        }

        let existingGroup = groups.find((group) => group.category === category);
        if (!existingGroup) {
          existingGroup = {
            category: category,
            categoryLabel: this.translateCategory(category),
            searches: [],
          };
          groups.push(existingGroup);
        }

        existingGroup.searches.push(search);

        return groups;
      }, [] as SearchGroup[]);

    // Sort searches alphabetically by name within each group
    groups.forEach((group) => {
      group.searches.sort((a, b) => {
        const nameA = a.name?.toLowerCase() ?? '';
        const nameB = b.name?.toLowerCase() ?? '';
        return nameA.localeCompare(nameB);
      });
    });

    // Sort groups by the defined category order
    return groups.sort((a, b) => {
      const orderA = this.categoryOrderMap.get(a.category) ?? Number.MAX_SAFE_INTEGER;
      const orderB = this.categoryOrderMap.get(b.category) ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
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

  private translateCategory(category: AutocountAICategory | ScheduleCategory): string {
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
      case AutocountAICategory.Undefined:
        return '';
    }

    return this.translocoService.translate(`${featureScopeName}.scheduleCategories.${category}`);
  }
}

class SearchGroup {
  category: AutocountAICategory | ScheduleCategory;
  categoryLabel: string;
  searches: SearchResult[];
}
