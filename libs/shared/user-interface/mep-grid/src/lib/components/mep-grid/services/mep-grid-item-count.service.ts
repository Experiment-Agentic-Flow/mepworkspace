import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';

/**
 * Manages the item count for mep-grid, covering three data source shapes:
 *   - plain arrays (synchronous)
 *   - DevExtreme DataSource with an optional store
 *   - DevExtreme CustomStore
 */
@Injectable()
export class MepGridItemCountService {
  private readonly count$ = new BehaviorSubject<number>(0);
  private readonly attached = new WeakSet<object>();
  readonly totalCount$ = this.count$.asObservable();

  /**
   * Attaches the service to a data source. Subsequent load/change events will push the
   * resolved total count
   */
  attach(source: any): void {
    if (Array.isArray(source)) {
      this.emit(source.length);
      return;
    }

    if (source instanceof DataSource) {
      this.subscribeLoaded(source.store());
      return;
    }

    if (source instanceof CustomStore) {
      this.subscribeLoaded(source);
    }
  }

  /** Push a count resolved from a grid summary (legacy onContentReady path). */
  updateFromSummary(rawValue: unknown): void {
    this.emit(rawValue);
  }

  private subscribeLoaded(targetStore: object & { on: (...args: any[]) => void }): void {
    if (this.attached.has(targetStore)) return;
    this.attached.add(targetStore);

    targetStore.on('loaded', (result: { totalCount?: number }) => {
      this.emit(result?.totalCount);
    });
  }

  private emit(value: unknown): void {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      this.count$.next(value);
    }
  }
}
