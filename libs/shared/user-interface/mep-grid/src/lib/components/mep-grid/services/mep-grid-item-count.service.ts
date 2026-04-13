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
   * Directly updates the count. Used when the grid obtains the filtered row count
   * from a content-ready event (e.g. after a filter is applied to a local array data source).
   */
  update(count: number): void {
    this.emit(count);
  }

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

  private subscribeLoaded(targetStore: object & { on: (...args: any[]) => void }): void {
    if (this.attached.has(targetStore)) return;
    this.attached.add(targetStore);

    targetStore.on('loaded', (result: any) => {
      if (Array.isArray(result)) {
        this.emit(result.length);
      } else {
        this.emit(result?.totalCount ?? result?.data?.length);
      }
    });
  }

  private emit(value: unknown): void {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value !== this.count$.value) {
      this.count$.next(value);
    }
  }
}
