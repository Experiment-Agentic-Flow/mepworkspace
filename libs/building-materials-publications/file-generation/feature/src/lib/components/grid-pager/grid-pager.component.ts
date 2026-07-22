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

  private readonly filteredCount = signal<number | null>(null);

  readonly currentPage = linkedSignal<{ items: T[]; filteredCount: number | null }, number>({
    source: () => ({ items: this.items(), filteredCount: this.filteredCount() }),
    computation: ({ items, filteredCount }, previous) => {
      const count = filteredCount ?? items.length;
      const totalPages = Math.ceil(count / this.pageSize()) || 1;
      return Math.min(previous?.value ?? 1, totalPages);
    },
  });

  readonly pageSize = linkedSignal<number[], number>({
    source: this.pageSizeOptions,
    computation: (options, previous) => {
      const prev = previous?.value ?? options[0] ?? 10;
      return options.includes(prev) ? prev : (options[0] ?? 10);
    },
  });

  protected readonly totalCount = computed(() => this.filteredCount() ?? this.items().length);
  protected readonly totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()) || 1);

  protected readonly startRecord = computed(() =>
    this.totalCount() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1
  );

  protected readonly endRecord = computed(() => Math.min(this.currentPage() * this.pageSize(), this.totalCount()));

  protected readonly pageSizeSelectOptions = computed(() =>
    this.pageSizeOptions().map((size) => ({ label: String(size), value: String(size) }))
  );

  constructor() {
    effect((onCleanup) => {
      const gridInstance = this.grid()?.instance;
      if (!gridInstance) {
        this.filteredCount.set(null);
        return;
      }

      const onOptionChanged = (e: { fullName: string }) => {
        const isSort = e.fullName.includes('.sortOrder') || e.fullName.includes('.sortIndex');
        const isPageIndex = e.fullName === 'paging.pageIndex';

        if (isSort || isPageIndex) {
          const expected = this.currentPage() - 1;
          if (gridInstance.pageIndex() !== expected) {
            gridInstance.pageIndex(expected);
          }
        }
      };

      const onContentReady = () => {
        this.filteredCount.set(gridInstance.totalCount());
      };

      gridInstance.on('optionChanged', onOptionChanged);
      gridInstance.on('contentReady', onContentReady);
      onCleanup(() => {
        gridInstance.off('optionChanged', onOptionChanged);
        gridInstance.off('contentReady', onContentReady);
      });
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
