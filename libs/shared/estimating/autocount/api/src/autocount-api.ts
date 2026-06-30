import { Signal, TemplateRef } from '@angular/core';
import {
  AIDetectionStatus,
  AiDrawing,
  AiScheduleItem,
  AISymbol,
  AISymbolsPatch,
  PatternSymbolCategory,
  AutocountContext,
  MatchSelection,
  PatternSearchArea,
  SearchResult,
  ResultsToDraw,
} from '@hcworkspace/shared/estimating/autocount/model';
import { Observable } from 'rxjs';

/**
 * `AutocountApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class AutocountApi {
  /**
   * Emits the active AutoCount context.
   *
   * See https://miro.com/app/board/uXjVN55XH98=/ for documentation on the different AutoCount contexts and possible
   * transitions between them.
   */
  readonly activeContext$: Observable<AutocountContext>;

  /**
   * The active AutoCount context.
   *
   * See https://miro.com/app/board/uXjVN55XH98=/ for documentation on the different AutoCount contexts and possible
   * transitions between them.
   */
  readonly activeContext: Signal<AutocountContext>;

  /**
   * Emits true if the active AutoCount context requires canvas (draw/review on drawing, add symbols, etc.)
   *
   * See https://miro.com/app/board/uXjVN55XH98=/ for documentation on the different AutoCount contexts and which ones
   * require canvas.
   */
  readonly activeContextRequiresCanvas$: Observable<boolean>;

  readonly AISymbols: Signal<AISymbol[]>;

  readonly AISymbolCategories: Signal<PatternSymbolCategory[]>;

  readonly doneAIDetections$: Observable<AIDetectionStatus[]>;

  readonly pendingAIDetections$: Observable<AIDetectionStatus[]>;

  readonly selectedSearch: Signal<SearchResult | undefined>;

  /**
   * Toggles between the AddingMissedSymbols and the ReviewOnDrawing context.
   */
  abstract toggleAddingMissedSymbols();

  /**
   * Toggle listing of results in the right side panel.
   */
  abstract toggleListingResults();
  /**
   * When the context is AddingMissedSymbols, this method is called to remember the missed symbols as they are added.
   * All pending missed symbols are saved when the context changes.
   */
  abstract pendingMissedSymbolsChanged(missedSymbolsPatternCoords: { x: number; y: number }[]);

  abstract loadDoneAIDetectionsForEstimate(estimateId: string): void;

  abstract runAIForSelectedDrawingsV2(
    estimateId: string,
    drawingsUrls: AiDrawing[],
    categories: PatternSymbolCategory[],
    scheduleItems: AiScheduleItem[]
  ): void;

  abstract updateSelectedMatches(selectedMatches: MatchSelection[]): void;

  abstract drawPrimarySearch(): void;

  abstract definePrimarySearch(area: PatternSearchArea): void;

  abstract defineSecondarySearch(area: PatternSearchArea): void;

  abstract loadAISymbols(): void;

  abstract deleteAISymbols(symbolIds: string[]): void;

  abstract patchAISymbols(aiSymbolsPatch: AISymbolsPatch): void;

  abstract loadAISymbolCategories(): void;

  abstract drawAndSaveSearchResults(resultsToDraw: ResultsToDraw);

  /**
   * Observable that emits when the review panel's Draw & Close action is triggered while a designation
   * template is active. The designation panel subscribes to this instead of receiving a callback via `@Input`.
   */
  readonly drawAndCloseRequested$: Observable<ResultsToDraw>;

  /**
   * Template registered by a consumer (e.g. hcui) to render inside the autocount review panel's designation slot.
   * Set via `registerDesignationTemplate()` after view init, matching the `setRightCanvasPanel` pattern.
   */
  readonly designationTemplate: Signal<TemplateRef<any> | null>;

  abstract registerDesignationTemplate(ref: TemplateRef<any>): void;

}
