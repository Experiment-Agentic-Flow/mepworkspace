import { computed, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { ComparisonProductStatus, FileProcessingStepStrategy } from '@hcworkspace/building-materials/file-processing/model';

export const DEFAULT_COMPARISON_FILTER = new Set([ComparisonProductStatus.Updated, ComparisonProductStatus.New]);

@Injectable()
export class StepStrategyRegistryService {
  private readonly ALL_STATUSES = new Set([
    ComparisonProductStatus.Updated,
    ComparisonProductStatus.New,
    ComparisonProductStatus.Unchanged,
  ]);

  private readonly _strategy = signal<FileProcessingStepStrategy | null>(null);
  private readonly _actionSuccess$ = new Subject<void>();
  private readonly _comparisonStatusFilter = signal<Set<ComparisonProductStatus>>(new Set());

  readonly currentStrategy = this._strategy.asReadonly();
  readonly actionSuccess$ = this._actionSuccess$.asObservable();
  readonly comparisonStatusFilter = this._comparisonStatusFilter.asReadonly();
  readonly activeComparisonFilter = computed(() => {
    const selected = this._comparisonStatusFilter();
    return selected.size > 0 ? selected : DEFAULT_COMPARISON_FILTER;
  });

  register(strategy: FileProcessingStepStrategy): void {
    this._strategy.set(strategy);
  }

  clear(): void {
    this._strategy.set(null);
    this._comparisonStatusFilter.set(new Set());
  }

  toggleComparisonStatus(status: ComparisonProductStatus): void {
    const current = new Set(this._comparisonStatusFilter());
    if (current.has(status)) {
      current.delete(status);
    } else {
      current.add(status);
    }
    this._comparisonStatusFilter.set(new Set(current));
  }

  selectAllComparisonStatuses(): void {
    const current = this._comparisonStatusFilter();
    const allActive = current.size === this.ALL_STATUSES.size && [...this.ALL_STATUSES].every(s => current.has(s));
    this._comparisonStatusFilter.set(allActive ? new Set() : new Set(this.ALL_STATUSES));
  }

  notifySuccess(): void {
    this._actionSuccess$.next();
  }
}
