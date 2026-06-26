import { Component, ContentChildren, Input, QueryList, TemplateRef, computed, effect, input, linkedSignal, output, untracked, ViewChild } from '@angular/core';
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Subject } from 'rxjs';
import { debounceTime, filter, map, skipWhile, take } from 'rxjs/operators';
import { DxSwitchComponent } from 'devextreme-angular';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { MepAutocountPanelTemplateDirective } from '../../directives/mep-autocount-panel-template.directive';

@Component({
  selector: 'mep-autocount-review-panel',
  templateUrl: './autocount-review-panel.component.html',
  styleUrls: ['./autocount-review-panel.component.scss'],
  standalone: false,
})
export class AutocountReviewPanelComponent {
  @ContentChildren(MepAutocountPanelTemplateDirective) panelTemplates: QueryList<MepAutocountPanelTemplateDirective>;

  /**
   * Trigger emitted when Draw & Close is invoked while a designation template is present.
   * The template component subscribes via `drawAndCloseTrigger$` context and calls `onClose` when ready.
   */
  private readonly _drawAndCloseTrigger = new Subject<void>();
  readonly designationPanelContext = {
    drawAndCloseTrigger$: this._drawAndCloseTrigger.asObservable(),
    onClose: () => this.close.emit(),
  };
  @ViewChild('addingMissedSymbolsSwitch') addingMissedSymbolsSwitch!: DxSwitchComponent;
  /** Propagated from a parent host (e.g. mep-main-graphical-takeoff) via an input binding. Takes precedence over a content-child template. */
  @Input() autocountReviewPanelTemplate: TemplateRef<any>;

  get resolvedDesignationTemplate() {
    return this.autocountReviewPanelTemplate ?? this.panelTemplates?.find((d) => d.templateName === 'designation')?.tRef;
  }

  readonly showMissedSymbolsToggle = input<boolean>(false);
  readonly showCloseButton = input<boolean>(false);
  readonly showBackButton = input<boolean>(false);
  readonly selectedSearch = this.autocountFacade.selectedSearch;
  readonly allUncountedMatchesSelected$ = this.autocountFacade.areAllUncountedMatchesSelected$;
  readonly isAnyMatchSelected$ = this.autocountFacade.isAnyUncountedMatchSelected$;
  readonly uncountedMatches = toSignal(this.autocountFacade.uncountedMatches$);
  readonly selectedMatchesCount = computed(() => this.uncountedMatches()?.filter((m) => m.selected).length ?? 0);
  readonly totalMatchesCount = computed(() => this.uncountedMatches()?.length ?? 0);

  readonly primarySearchId = input.required<string>();
  readonly subSearchId = input.required<string>();
 

  readonly close = output();
  readonly reviewInGrid = output<void>();
  readonly reviewOnDrawing = output<void>();

  readonly isReviewingOnDrawing = computed(() => {
    const type = this.autocountFacade.activeContext()?.type;
    return type === AutocountContextType.ReviewingOnDrawing || type === AutocountContextType.AddingMissedSymbols;
  });

  addingMissedSymbols$ = this.autocountFacade.activeContext$.pipe(
    map((context) => context.type === AutocountContextType.AddingMissedSymbols),
    debounceTime(1) // HACK: debounce to prevent dx-switch from toggling back immediately after clicking
  );

  private readonly primarySearch = computed(() => {
    return this.autocountFacade.activeDrawingSearches().find((search) => search.searchId === this.primarySearchId());
  });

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
  readonly designationLinkAutocount = this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations;
  private readonly matchSelections = toSignal(this.autocountFacade.matchSelections$, { initialValue: [] as MatchSelection[] });
  addToAILibrary = true;

  private readonly linkedDesignation = computed(() => {
    const search = this.primarySearch();
    if (!search?.isAutoScheduleDetection) return undefined;
    const searchName = search.name;
    return this.schedulesApi
      .loadedSchedules()
      .filter((s) => s.listCategories?.includes('Estimating:Designations'))
      .flatMap((s) => s.designations)
      .find((d) => d.key === searchName);
  });
  readonly isLinkedItem = computed(() => !!this.linkedDesignation());
  readonly linkedItemKey = computed(() => this.linkedDesignation()?.key);
  readonly linkedItemDescription = computed(() => this.linkedDesignation()?.description);
  readonly linkedItemLoading = computed(() => this.designationLinkAutocount() && !this.schedulesApi.schedulesLoaded());
  readonly useTakeoffDesignation = linkedSignal(() => this.isLinkedItem());

  constructor(
    private autocountFacade: AutocountFacade,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private layersFacade: LayersFacade,
    private logger: Logger,
    private mepDialogService: MepDialogService,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private stylesFacade: StylesFacade,
    private schedulesApi: SchedulesApi,
  ) {
    this.loadSchedules();    

    effect(() => {
      // TODO: this effect is retrofitting the old "init" logic.
      // There's likely a better way to reason about this with signals.

      // when selecting a different search...
      const primaryId = this.primarySearchId();
      const subId = this.subSearchId();
      this.currentConfidence = this.currentSearchConfidence();

      // ...reset selected matches, but only if the search has no existing selections in the store.
      // This prevents resetting user selections when switching view modes recreates the component
      // for the same search.
      untracked(() => {
        const searchId = subId || primaryId;
        const hasExistingSelections = this.matchSelections().some((s) => s.searchId === searchId);
        if (!hasExistingSelections) {
          this.selectAll(true);
        }
      });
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

   private loadSchedules() {
    if (!this.schedulesApi.schedulesLoaded() && this.sharedGraphicalTakeoffFeatures.aiTakeoffDesignations()) {
      const estimateId = this.estimatesApi.selectedEstimateId();
      const listCategories = [['Estimating:Schedules'], ['Estimating:Designations']];
       
      this.schedulesApi.loadSchedules(estimateId, listCategories);
    }
  }

  private drawSelectedMatches() {
    if (this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols) {
      // toggle adding missed symbols off to commit any pending symbols before drawing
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

      // we make sure that the results are deselected after drawing
      this.selectAll(false);
    });
  }

  onReviewInGrid() {
    this.reviewInGrid.emit();
  }

  onReviewOnDrawing() {
    this.reviewOnDrawing.emit();
  }

  onClose() {
    this.close.emit();
  }

  onDrawAndContinue() {
    this.drawSelectedMatches();
  }

  onDrawAndClose() {
    this.drawSelectedMatches();
    if (this.resolvedDesignationTemplate) {
      // Delegate the close sequence to the projected template component via context.
      this._drawAndCloseTrigger.next();
      return;
    }
    if (this.useTakeoffDesignation()) {
      this.autocountFacade.designationCommitInProgress$.pipe(
        skipWhile((inProgress) => !inProgress),
        filter((inProgress) => !inProgress),
        take(1)
      ).subscribe(() => this.close.emit());
    } else {
      this.close.emit();
    }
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

  /**
   * @param state true to select all, false to deselect all
   */
  selectAll(state: boolean) {
    const confidence = state
      ? -1 // select all (every match confidence is higher than -1)
      : 101; // deselect all (every match confidence is lower than 101)
    this.updateSelectedMatches(confidence);
  }

  private updateSelectedMatchesTimeoutId: ReturnType<typeof setTimeout>;

  onChangedSearchConfidence(confidence: number) {
    // using timeout for a debounce because updating selections and drawing review results is expensive and blocks the UI
    clearTimeout(this.updateSelectedMatchesTimeoutId);
    const DEBOUNCE_TIME = 150;
    this.updateSelectedMatchesTimeoutId = setTimeout(() => {
      this.updateSelectedMatches(confidence);
    }, DEBOUNCE_TIME);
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

  toggleAddToAILibrary() {
    this.addToAILibrary = !this.addToAILibrary;
  }

  deleteSelectedMatches() {
    const deleteDialog = this.mepDialogService.deleteConfirmation();
    deleteDialog.afterClosed$.pipe(take(1)).subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.autocountFacade.deleteSelectedMatches();
      }
    });
  }

  onToggleAddingMissedSymbols(e: { value?: boolean }) {
    const wasAdding = this.autocountFacade.activeContext().type === AutocountContextType.AddingMissedSymbols;
    if (Boolean(e.value) !== wasAdding) {
      this.autocountFacade.toggleAddingMissedSymbols();
    }
  }

  toggleAddingMissedSymbolsFromLabel() {
    const currentState = this.addingMissedSymbolsSwitch.value;
    this.onToggleAddingMissedSymbols({ value: !currentState });
  }
}
