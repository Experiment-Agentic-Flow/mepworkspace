import {
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'mep-grid-pager',
  templateUrl: './grid-pager.component.html',
  styleUrl: './grid-pager.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridPagerComponent<T = unknown> {
  readonly items = input<T[]>([]);
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);
  readonly grid = input<DxDataGridComponent | null>(null);

  private readonly filteredItems = signal<T[] | null>(null);
  private readonly effectiveItems = computed(() => this.filteredItems() ?? this.items());
  private lastFilterJson = '';

  readonly currentPage = linkedSignal<T[], number>({
    source: this.effectiveItems,
    computation: (items, previous) => {
      const totalPages = Math.ceil(items.length / this.pageSize()) || 1;
      return Math.min(previous?.value ?? 1, totalPages);
    },
  });

  readonly pageSize = linkedSignal<number[], number>({
    source: this.pageSizeOptions,
    computation: (options, previous) => {
      const prev = previous?.value ?? options[0] ?? 10;
      return options.includes(prev) ? prev : options[0] ?? 10;
    },
  });

  protected readonly totalCount = computed(() => this.effectiveItems().length);
  protected readonly totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()) || 1);

  protected readonly startRecord = computed(() =>
    this.totalCount() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1
  );

  protected readonly endRecord = computed(() => Math.min(this.currentPage() * this.pageSize(), this.totalCount()));

  protected readonly pageSizeSelectOptions = computed(() =>
    this.pageSizeOptions().map((size) => ({ label: String(size), value: String(size) }))
  );

  readonly pagedItems = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.effectiveItems().slice(start, start + this.pageSize());
  });

  constructor() {
    effect(() => {
      this.items();
      this.lastFilterJson = '';
      this.filteredItems.set(null);
    });

    effect((onCleanup) => {
      const gridInstance = this.grid()?.instance;
      this.filteredItems.set(null);
      this.lastFilterJson = '';
      if (!gridInstance) {
        return;
      }

      const onContentReady = () => {
        const combinedFilter = gridInstance.getCombinedFilter();
        const filterJson = combinedFilter ? JSON.stringify(combinedFilter) : '';

        if (filterJson === this.lastFilterJson) {
          return;
        }
        this.lastFilterJson = filterJson;

        if (combinedFilter) {
          gridInstance
            .getDataSource()
            .store()
            .load({ filter: combinedFilter })
            .then((items) => this.filteredItems.set(items as T[]));
        } else {
          this.filteredItems.set(null);
        }
      };

      gridInstance.on('contentReady', onContentReady);
      onCleanup(() => gridInstance.off('contentReady', onContentReady));
    });
  }

  protected onPageChange(event: Event): void {
    const newPage = (event as CustomEvent<{ newPage: number }>).detail.newPage;
    this.currentPage.set(newPage);
  }

  protected onPageSizeChange(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
    this.currentPage.set(1);
  }
}
