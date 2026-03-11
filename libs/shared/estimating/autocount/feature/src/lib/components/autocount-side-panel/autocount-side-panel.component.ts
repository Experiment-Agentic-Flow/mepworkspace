import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostBinding,
  Output,
  QueryList,
  ViewChildren,
  computed,
  effect,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutocountAICategory, SearchResult } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@jsverse/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
  standalone: false,
})
export class AutoCountSidePanelComponent implements AfterViewInit {
  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<{ searchId: string; subSearchId?: string }>();
  @Output() newSearchClicked = new EventEmitter();
  @Output() repeatSearchClicked = new EventEmitter();
  @ViewChildren('displayGrid') private displayGrids!: QueryList<ElementRef<HTMLElement>>;
  @HostBinding('style.--autocount-side-panel-display-grid-width.px') displayGridWidthPx: number | undefined;

  readonly currentlyEditingSearchId = signal<string>(undefined);

  public static readonly COLLAPSED_STORAGE_KEY = 'autocount-panel-collapsed-categories';

  private loadCollapsedCategories(): Set<string> {
    try {
      const stored = this.sessionStorageService.get<string[]>(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY);
      return stored ? new Set<string>(stored) : new Set<string>();
    } catch {
      return new Set<string>();
    }
  }

  private readonly collapsedCategories = signal<Set<string>>(this.loadCollapsedCategories());

  toggleCategoryCollapsed(category: string): void {
    this.collapsedCategories.update((set) => {
      const newSet = new Set(set);

      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      try {
        this.sessionStorageService.set(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY, Array.from(newSet));
      } catch {
        // sessionStorage unavailable
      }
      return newSet;
    });
  }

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
    const groups = (this.searches()?.filter((search) => Boolean(search.isAutomated)) || []).reduce((groups, search) => {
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
          collapsed: this.collapsedCategories().has(category),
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
        collapsed: this.collapsedCategories().has(AutocountAICategory.Undefined),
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

  constructor(
    private autocountFacade: AutocountFacade,
    private autoCountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi,
    private sessionStorageService: SessionStorageService,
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

  ngAfterViewInit() {
    queueMicrotask(() => this.updateDisplayGridWidth());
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

  onToggleEditingSearchName(isEditing: boolean, searchId: string) {
    this.currentlyEditingSearchId.set(isEditing ? searchId : undefined);
  }

  private updateDisplayGridWidth() {
    const maxWidth = Math.max(...this.displayGrids.map((grid) => Math.ceil(grid.nativeElement.scrollWidth)), 0);
    this.displayGridWidthPx = maxWidth > 0 ? maxWidth : undefined;
  }

  private translateCategory(category: AutocountAICategory | ScheduleCategory): string {
    switch (category) {
      case AutocountAICategory.OutletsAndReceptacles:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.OutletsAndReceptacles`);
      case AutocountAICategory.SwitchesAndSensors:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.SwitchesAndSensors`);
      case AutocountAICategory.OldAutomatedSearch:
        return this.translocoService.translate(`${featureScopeName}.panel.AISymbolRecognition`);
      case AutocountAICategory.Communications:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.Communications`);
      case AutocountAICategory.FireAlarm:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.FireAlarm`);
      case AutocountAICategory.LightingFixtures:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.LightingFixtures`);
      case AutocountAICategory.MotorizedAndHVACEquipment:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.MotorizedAndHVACEquipment`);
      case AutocountAICategory.MotorsAndControls:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.MotorsAndControls`);
      case AutocountAICategory.PowerDistributionEquipment:
        return this.translocoService.translate(`${featureScopeName}.aiSymbol.PowerDistributionEquipment`);
      case AutocountAICategory.Undefined:
        return '';
    }

    return this.translocoService.translate(`${featureScopeName}.scheduleCategories.${category}`);
  }
}

class SearchGroup {
  category: AutocountAICategory | ScheduleCategory;
  categoryLabel: string;
  collapsed: boolean;
  searches: SearchResult[];
}
