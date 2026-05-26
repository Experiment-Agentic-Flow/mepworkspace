import { computed, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { ComparisonProductStatus, FileProcessingStepStrategy, MappingStepStatus } from '@hcworkspace/building-materials/file-processing/model';

export const DEFAULT_COMPARISON_FILTER = new Set([ComparisonProductStatus.Updated, ComparisonProductStatus.New]);

@Injectable()
export class StepStrategyRegistryService {
  private readonly ALL_COMPARISON_STATUSES = new Set([
    ComparisonProductStatus.Updated,
    ComparisonProductStatus.New,
    ComparisonProductStatus.Unchanged,
  ]);

  private readonly _strategy = signal<FileProcessingStepStrategy | null>(null);
  private readonly _actionSuccess$ = new Subject<void>();
  private readonly _comparisonStatusFilter = signal<Set<ComparisonProductStatus>>(new Set());
  private readonly _mappingStatusFilter = signal<Set<MappingStepStatus>>(new Set());

  readonly currentStrategy = this._strategy.asReadonly();
  readonly actionSuccess$ = this._actionSuccess$.asObservable();
  readonly comparisonStatusFilter = this._comparisonStatusFilter.asReadonly();
  readonly mappingStatusFilter = this._mappingStatusFilter.asReadonly();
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
    this._mappingStatusFilter.set(new Set());
  }

  toggleComparisonStatus(status: ComparisonProductStatus): void {
    this._comparisonStatusFilter.set(this.toggled(this._comparisonStatusFilter(), status));
  }

  selectAllComparisonStatuses(): void {
    const current = this._comparisonStatusFilter();
    const allActive = current.size === this.ALL_COMPARISON_STATUSES.size && [...this.ALL_COMPARISON_STATUSES].every(s => current.has(s));
    this._comparisonStatusFilter.set(allActive ? new Set() : new Set(this.ALL_COMPARISON_STATUSES));
  }

  toggleMappingStatus(status: MappingStepStatus): void {
    this._mappingStatusFilter.set(this.toggled(this._mappingStatusFilter(), status));
  }

  notifySuccess(): void {
    this._actionSuccess$.next();
  }

  private toggled<T>(current: Set<T>, status: T): Set<T> {
    const next = new Set(current);
    if (next.has(status)) {
      next.delete(status);
    } else {
      next.add(status);
    }
    return next;
  }
}
