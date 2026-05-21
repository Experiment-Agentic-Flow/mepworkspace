import {
  ChangeDetectionStrategy,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  input,
  linkedSignal,
} from '@angular/core';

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

  readonly currentPage = linkedSignal(() => {
    this.items();
    return 1;
  });

  readonly pageSize = linkedSignal<number[], number>({
    source: this.pageSizeOptions,
    computation: (options, previous) => {
      const prev = previous?.value ?? options[0] ?? 10;
      return options.includes(prev) ? prev : options[0] ?? 10;
    },
  });

  protected readonly totalCount = computed(() => this.items().length);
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
    return this.items().slice(start, start + this.pageSize());
  });

  protected onPageChange(event: Event): void {
    const newPage = (event as CustomEvent<{ newPage: number }>).detail.newPage;
    this.currentPage.set(newPage);
  }

  protected onPageSizeChange(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
    this.currentPage.set(1);
  }
}
