import { Signal } from '@angular/core';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { CanvasCommand, CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export abstract class SharedGraphicalTakeoffApi {
  /**
   * Emits the current value of next takeoff. If defined, it means takeoff is in progress - either:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   */
  abstract readonly nextTakeoff$: Observable<NextTakeoff>;

  /**
   * Gets the current value of next takeoff. If defined, it means takeoff is in progress - either:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   */
  abstract get nextTakeoff(): NextTakeoff;

  /**
   * Emits the ids of the takeoffs which have had their quantities changed or were linked.
   */
  abstract readonly takeoffQtyOrLinkChanged$: Observable<{ takeoffIds: string[] }>;

  /**
   * Emits the current active tool. If defined, it means a tool is active on the canvas.
   */
  abstract readonly activeTool$: Observable<CanvasTool>;

  /**
   * Emits the id of the drawing successfully loaded on the canvas.
   */
  abstract readonly loadedDrawingId$: Observable<string>;

  /**
   * Emits the value of whether migrating company styles is in progress.
   */
  abstract readonly isMigratingCompanyStylesInProgress$: Observable<boolean>;

  /**
   * The value indicating if editing the takeoffs is disabled or enabled.
   */
  abstract readonly takeoffEditingDisabled: Signal<boolean>;

  /**
   * Emits the current value indicating if canvas manager is initialized or not initialized.
   */
  abstract readonly isInitializedCanvasManager$: Observable<boolean>;

  /**
   * The current value indicating if canvas manager is initialized or not initialized.
   */
  abstract readonly isInitializedCanvasManager: Signal<boolean>;

  /**
   * Sets the value of next takeoff, starting a new takeoff process where either:
   * - a takeoff annotation tool is active for the user to draw a new annotation group;
   * - or, the user is in the process of selecting an existing annotation group to be linked with takeoff.
   */
  abstract setNextTakeoff(nextTakeoff: NextTakeoff): void;

  /**
   * Resets the value of next takeoff, essentially cancelling an in-progress takeoff.
   */
  abstract clearNextTakeoff(): void;

  /**
   * @param takeoffIds - The ids of the takeoffs to be selected.
   * @param isExternal If true, will emit that annotation selection is external. This can be used to check if the
   * selection was made by an external system (e.g. desktop application), so that applications do not notify each other
   * in a loop for what is selected.
   */
  abstract selectAnnotationsByTakeoffIds(takeoffIds: string[], isExternal?: boolean): void;

  /**
   * @param groupIds - The ids of the annotation groups to be selected.
   * @param isExternal If true, will emit that annotation selection is external. This can be used to check if the
   * selection was made by an external system (e.g. desktop application), so that applications do not notify each other
   * in a loop for what is selected.
   */
  abstract selectAnnotationsByGroupIds(groupIds: string[], isExternal?: boolean): void;

  /**
   * Draws the search results on the canvas.
   * @param resultsToDraw - The results to be drawn on the canvas.
   */
  abstract drawSearchResults(resultsToDraw: ResultsToDraw): void;

  /**
   * @param countableAnnotations - The countable annotations for which to get the existing counts.
   * @returns The counts in pattern coords  for the given countable annotations.
   */
  abstract getExistingCounts(countableAnnotations: CountTakeoffAnnotation[]): Promise<Count[]>;

  /**
   * Activates the tool for renaming drawings by allowing you to select an area from the canvas.
   * Will call `AutoRenameApi.snapshotTaken` after selecting area from canvas.
   * Will call `AutoRenameApi.canceledAutoRenamed` if the tool is cancelled (reset).
   */
  abstract activateAutoRenameDrawingTool(): void;

  /**
   * Activates the tool for AutoCount that allows the user to select an area from the canvas.
   */
  abstract activateAutoCountTool(secondarySearchArea?: SecondarySearchArea): void;

  /**
   * Activates the tool for AutoCount that allows the user to add missed symbols to an existing search.
   */
  abstract activateAutoCountMissedSymbolsTool(): void;

  /**
   * Cancels any ongoing run. This will reset the active tool and emit an cancel run callback.
   */
  abstract cancelRun(isExternal: boolean): void;

  /**
   * Resets any active tool.
   * TODO: Should this be removed leaving just cancelRun?
   */
  abstract resetActiveTool(): void;

  /**
   * Disable or enable the takeoff editing.
   */
  abstract disableTakeoffEditing(disable: boolean): void;
}

/**
 * Describes an in-progress takeoff to be performed by the user by either drawing a new annotation group or selecting
 * an existing one.
 */
export interface NextTakeoff {
  /**
   * The takeoff id represents the link between an annotation group and a graphical takeoff item.
   */
  takeoffId: string;

  /**
   * The command used for drawing a new annotation group (e.g. the length takeoff annotation tool).
   */
  // TODO: update the api so that only the type of takeoff is required (count, length or area)
  command: CanvasCommand;

  /**
   * If set to:
   * - `true`, the user is in the process of selecting an existing annotation group to be linked with takeoff;
   * - `false`, a takeoff annotation tool is active for the user to draw a new annotation group.
   */
  isLinkToEstimatingStep: boolean;

  /**
   * If set to:
   * - `true`, the user should be able to choose between drawing a new annotation group or selecting an existing one;
   * - `false`, the user should only be able selecting an existing one.
   */
  canDraw: boolean;
}
