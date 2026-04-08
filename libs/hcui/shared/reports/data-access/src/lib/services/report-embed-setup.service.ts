import { inject } from '@angular/core';
import { ReportsFacade } from '../+state/reports.facade';
import { Observable } from 'rxjs';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';

/**
 * Abstract strategy resolved per route via Angular `providers[]`.
 * Each domain lib provides a concrete implementation for its report type.
 */
export abstract class ReportEmbedSetupService {
  private readonly reportsFacade = inject(ReportsFacade);

  /**
   * The domain-specific API endpoint for fetching the embed config.
   * Each concrete class declares this as a constant.
   */
  protected abstract readonly endpoint: string;

  /**
   * Stream of the current report configuration from the store.
   */
  protected readonly reportConfiguration$ = this.reportsFacade.reportConfiguration$;

  /**
   * Called once by ReportsComponent on init.
   * Dispatches getReportEmbedConfig using the concrete class's endpoint.
   */
  initialize(): void {
    this.reportsFacade.getReportEmbedConfig(this.endpoint);
  }

  /**
   * Called by ReportsComponent.ngOnDestroy().
   * Override to release domain state (e.g. clear a snapshot slice).
   * Default is a no-op.
   */
  cleanup(): void {}

  /**
   * Builds a narrow currency symbol (e.g. "$") from a language tag and ISO currency code.
   * Returns an empty string when the Intl formatter produces no currency part.
   */
  protected buildCurrencySymbol(language: string, currency: unknown): string {
    return (
      Intl.NumberFormat(language, {
        style: 'currency',
        currency: currency.toString(),
        currencyDisplay: 'narrowSymbol',
      })
        .formatToParts()
        .find((part) => part.type === 'currency')?.value ?? ''
    );
  }

  /**
   * Emits exactly once with the fully constructed IPaginatedReportLoadConfiguration
   * when the embed config response and all required domain data are available.
   */
  abstract readonly embedConfig$: Observable<IPaginatedReportLoadConfiguration>;
}
