import { Observable } from 'rxjs';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';

/**
 * Abstract strategy resolved per route via Angular `providers[]`.
 * Each domain lib provides a concrete implementation for its report type.
 * ReportsComponent depends only on this token — zero domain knowledge in shared.
 */
export abstract class ReportEmbedSetupService {
  /**
   * Called once by ReportsComponent on init.
   * Implementations dispatch getReportEmbedConfig with their domain endpoint.
   */
  abstract initialize(): void;

  /**
   * Called by ReportsComponent.ngOnDestroy().
   * Override to release domain state (e.g. clear a snapshot slice).
   * Default is a no-op.
   */
  cleanup(): void {}

  /**
   * Emits exactly once with the fully constructed IPaginatedReportLoadConfiguration
   * when the embed config response and all required domain data are available.
   */
  abstract readonly embedConfig$: Observable<IPaginatedReportLoadConfiguration>;
}
