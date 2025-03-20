import { Signal } from '@angular/core';

export abstract class MeasurementsApi {
  abstract isSummaryOpen: Signal<boolean>;
  abstract isSummaryDownloadInProgress: Signal<boolean>;

  abstract setIsSummaryOpen(isOpen: boolean): void;
  abstract downloadSummary(): void;

  abstract findInSummary(id: string): void;
}
