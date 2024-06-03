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

  readonly doneAIDetections$: Observable<AIDetectionStatus[]>;

  readonly pendingAIDetections$: Observable<AIDetectionStatus[]>;

  abstract loadDoneAIDetectionsForEstimate(estimateId: string): void;

  abstract runAIForSelectedDrawings(estimateId: string, drawingsUrl: string[], categories: string[]): void;
}
