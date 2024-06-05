import { Signal } from '@angular/core';
import { AIDetectionStatus, AutocountContext } from '@hcworkspace/shared/estimating/autocount/model';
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

  readonly doneAIDetections$: Observable<AIDetectionStatus[]>;

  readonly pendingAIDetections$: Observable<AIDetectionStatus[]>;

  /**
   * Toggles between the AddingMissedSymbols and the ReviewOnDrawing context.
   */
  abstract toggleAddingMissedSymbols();

  /**
   * When the context is AddingMissedSymbols, this method is called to remember the missed symbols as they are added.
   * All pending missed symbols are saved when the context changes.
   */
  abstract pendingMissedSymbolsChanged(missedSymbolsPatternCoords: { x: number; y: number }[]);

  abstract loadDoneAIDetectionsForEstimate(estimateId: string): void;

  abstract runAIForSelectedDrawings(estimateId: string, drawingsUrl: string[], categories: string[]): void;
}
