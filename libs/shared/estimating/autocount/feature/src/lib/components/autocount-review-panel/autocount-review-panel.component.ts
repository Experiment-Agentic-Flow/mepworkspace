import { Component, computed, effect, EventEmitter, input, linkedSignal, Output, untracked, ViewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContextType,
  MatchSelection,
  ResultsToDraw,
  SearchPatch,
  SubSearchPatch,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { debounceTime, map, take } from 'rxjs/operators';
import { DxSwitchComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-autocount-review-panel',
  templateUrl: './autocount-review-panel.component.html',
  styleUrls: ['./autocount-review-panel.component.scss'],
  standalone: false,
})
export class AutocountReviewPanelComponent {
  @ViewChild('addingMissedSymbolsSwitch') addingMissedSymbolsSwitch!: DxSwitchComponent;

  readonly primarySearchId = input.required<string>();
  readonly subSearchId = input.required<string>();
  readonly drawingRotation = input.required<number>();
  readonly showMissedSymbolsToggle = input<boolean>(false);

  @Output() close = new EventEmitter<void>();

  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);
  readonly selectedMatchesCount = computed(() => this.uncountedMatches()?.filter((m) => m.selected).length ?? 0);
  readonly totalMatchesCount = computed(() => this.uncountedMatches()?.length ?? 0);

  // --- Draw logic (merged from AutocountDrawComponent) ---
  private readonly primarySearch = computed(() => {
    return this.autocountFacade.activeDrawingSearches().find((search) => search.searchId === this.primarySearchId());
  });

   addingMissedSymbols$ = this.autocountFacade.activeContext$.pipe(
    map((context) => context.type === AutocountContextType.AddingMissedSymbols),
    debounceTime(1) // HACK: debounce to prevent dx-switch from toggling back immediately after clicking
  );

  onToggleAddingMissedSymbols(e: { value?: boolean }) {
    const wasAdding = this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols;
    if (Boolean(e.value) !== wasAdding) {
      this.autocountFacade.toggleAddingMissedSymbols();
    }
  }

  toggleFromLabel() {
    // We want to trigger the same logic as if the switch was clicked.
    // We fetch the current state from the switch reference
    const currentState = this.addingMissedSymbolsSwitch.value;
    
    // Manually call your toggle function with the flipped value
    this.onToggleAddingMissedSymbols({ value: !currentState });
  }

  readonly searchResult = computed(() => {
    const primarySearch = this.primarySearch();
    if (!primarySearch) {
      return undefined;
    }
    const subSearchId = this.subSearchId();
    if (subSearchId) {
      return primarySearch.subSearches.find((subSearch) => subSearch.searchId === subSearchId);
    } else {
      return primarySearch;
    }
  });

  readonly selectedAutoCountStyleId = linkedSignal(
    () => this.searchResult()?.styleId || this.stylesFacade.activeStyleId()
  );

  readonly selectedAutoCountLayerId = linkedSignal(
    () => this.searchResult()?.layerId || this.layersFacade.activeLayerId()
  );

  readonly currentSearchConfidence = computed(() => Math.trunc((this.searchResult()?.confidence || 0) * 100));
  currentConfidence = 1;
  readonly aiSymbolLibrary = this.sharedGraphicalTakeoffFeatures.aiSymbolLibrary;
  addToAILibrary = true;

  constructor(
    private autocountFacade: AutocountFacade,
    private drawingsApi: DrawingsApi,
    private layersFacade: LayersFacade,
    private logger: Logger,
    private mepDialogService: MepDialogService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private stylesFacade: StylesFacade
  ) {
    effect(() => {
      this.primarySearchId();
      this.subSearchId();
      this.currentConfidence = this.currentSearchConfidence();

      untracked(() => {
        this.selectAll(true);
      });
    });
  }

  selectAll(state: boolean) {
    const confidence = state
      ? -1
      : 101;
    this.updateSelectedMatches(confidence);
  }

  onClose() {
    this.close.emit();
  }

  toggleAddToAILibrary(){
    this.addToAILibrary = !this.addToAILibrary;
  }

  deleteSelectedMatches() {
    const deleteDialog = this.mepDialogService.deleteConfirmation();
    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.autocountFacade.deleteSelectedMatches();
      }
    });
  }

  onSelectedAutoCountStyleChanged(styleId: string) {
    this.selectedAutoCountStyleId.set(styleId);
  }

  onSelectedAutoCountLayerChanged(layer: LayerNode) {
    this.selectedAutoCountLayerId.set(layer.id);
    if (layer.metadata?.styleReferenceId) {
      this.selectedAutoCountStyleId.set(layer.metadata.styleReferenceId);
    }
  }

  onDrawAndContinue() {
    this.drawSelectedMatches();
  }

  onDrawAndClose() {
    this.drawSelectedMatches();
    this.close.emit();
  }
  
  onChangedSearchConfidence(confidence: number) {
    clearTimeout(this.updateSelectedMatchesTimeoutId);
    const DEBOUNCE_TIME = 150;
    this.updateSelectedMatchesTimeoutId = setTimeout(() => {
      this.updateSelectedMatches(confidence);
    }, DEBOUNCE_TIME);
  }

  private updateSelectedMatchesTimeoutId: ReturnType<typeof setTimeout>;

  private drawSelectedMatches() {
    if (this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols) {
      this.autocountFacade.toggleAddingMissedSymbols();
    }

    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      const selectedMatches = uncountedMatches.filter((match) => match.selected);
      if (!selectedMatches.length) {
        return;
      }

      const style = this.getJobStyle(this.selectedAutoCountStyleId());

      const resultsToDraw: ResultsToDraw = {
        searchId: this.searchResult().searchId,
        matches: selectedMatches,
        style: style,
        layerId: this.selectedAutoCountLayerId(),
        sourceName: this.searchResult().name,
        addingMissedSymbols: false,
        annotationDescription: this.primarySearch().name,
      };
      this.autocountFacade.drawResults(resultsToDraw);

      if (this.aiSymbolLibrary() && this.addToAILibrary) {
        const createAISymbolsRequest = {
          className: this.searchResult().name,
          category: this.searchResult().category,
          drawingUrl: this.drawingsApi.selectedDrawing()?.pngPath,
          bBoxes: resultsToDraw.matches.map((match) => ({
            centerX: match.centerX,
            centerY: match.centerY,
            width: match.width,
            height: match.height,
          })),
        };
        this.autocountFacade.createAISymbols(createAISymbolsRequest);
      }

      this.logger.track('AutoCountDrawResults', {
        type: this.searchResult().isAutomated
          ? this.searchResult().isAutoScheduleDetection
            ? 'Schedule search (AI)'
            : 'Generic symbol recognition (AI)'
          : 'Manual',
        category: this.searchResult().category,
        searchName: this.searchResult().name,
        numberOfDrawResults: selectedMatches.length,
      });

      this.updateSearchStyleAndLayer(style.id);
      this.selectAll(false);
    });
  }

  private getJobStyle(activeStyleId: string): Style {
    return this.stylesFacade.jobStyles().find((style) => style.id === activeStyleId);
  }

  private updateSearchStyleAndLayer(styleId: string) {
    const patch: SearchPatch | SubSearchPatch = {};
    if (this.selectedAutoCountLayerId() !== this.searchResult().layerId) {
      patch.layerId = this.selectedAutoCountLayerId();
    }
    if (styleId !== this.searchResult().styleId) {
      patch.styleId = styleId;
    }

    if (Object.keys(patch).length < 1) {
      return;
    }

    if (this.subSearchId()) {
      this.autocountFacade.patchSubSearch(this.primarySearchId(), this.subSearchId(), patch);
    } else {
      this.autocountFacade.patchSearch(this.searchResult().searchId, patch);
    }
  }

  private updateSelectedMatches(confidence: number) {
    const matchSelections = this.buildMatchSelections(confidence);
    this.autocountFacade.updateSelectedMatches(matchSelections);
  }

  private buildMatchSelections(confidence: number): MatchSelection[] {
    const matchSelections: MatchSelection[] = [];
    this.autocountFacade.uncountedMatches$.pipe(take(1)).subscribe((uncountedMatches) => {
      uncountedMatches.forEach((match) => {
        const matchConfidence = match.confidence * 100;
        matchSelections.push({
          searchId: this.searchResult().searchId,
          className: match.className,
          selected: matchConfidence >= confidence,
        });
      });
    });
    return matchSelections;
  }
}
