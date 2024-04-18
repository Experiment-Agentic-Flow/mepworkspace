import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
   * Activates the tool for renaming drawings by allowing you to select an area from the canvas.
   * Will call `AutoRenameApi.snapshotTaken` after selecting area from canvas.
   * Will call `AutoRenameApi.canceledAutoRenamed` if the tool is cancelled (reset).
   */
  abstract activateAutoRenameDrawingTool(): void;

  /**
   * Resets any active tool.
   */
  abstract resetActiveTool(): void;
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
