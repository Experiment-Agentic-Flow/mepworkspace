import { Observable } from "rxjs";

/**
 * `DrawingCompareApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class DrawingCompareApi {

  /**
   * Represents toggle for new version overlay
   */
  newVersionOverlayToggle$: Observable<boolean | undefined>;

  /**
   * Toggle the new version drawing overlay
   */
    abstract toggleNewVersionOverlay(value: boolean): void;
}
