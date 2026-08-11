import { Component, Input, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { DxSelectBoxTypes } from 'devextreme-angular/ui/select-box';
import { DEFAULT_FILTER_VALUE, FilterItem, MIN_OPTIONS_TO_ENABLE_FILTER } from '@hcworkspace/vendorweb3d/search/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { QueryParamsService, SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-filter-item',
  templateUrl: './filter-item.component.html',
  styleUrl: './filter-item.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FilterItemComponent implements OnInit, OnDestroy {
  @ViewChild('selectBox', { static: false }) selectBox: any;
  @Input() filters: FilterItem[];
  @Input() filterType: string;
  @Input() showCategories: boolean;
  private readonly unsubscribe = new Subject<void>();
  isExpanded = false;
  isManufProductLineActive = false;
  activeValue: string;
  previousValue: string;
  width: number | undefined;
  noDataText: string;
  readonly minOptions = MIN_OPTIONS_TO_ENABLE_FILTER;
  protected readonly DEFAULT_FILTER_VALUE = DEFAULT_FILTER_VALUE;

  constructor(
    private readonly searchFacade: Vendorweb3dSearchFacade,
    private readonly queryParamsService: QueryParamsService,
    private readonly searchControlService: SearchControlService
  ) {}

  displayExprFn = (item: FilterItem | null) => {
    if (item) {
      return item.value;
    }
    // Fallback: if the value is not found in the filtered list, try to find it in the full list
    if (this.previousValue) {
      const fallbackItem = this.filters.find((f) => f.key === this.previousValue);
      return fallbackItem ? fallbackItem.value : this.previousValue;
    }
  };

  get selectedItemTooltip(): string | undefined {
    if (!this.activeValue || this.activeValue === DEFAULT_FILTER_VALUE) {
      return undefined;
    }
    const selectedItem = this.filters?.find((f) => f.key === this.activeValue);
    return selectedItem?.field;
  }

  ngOnInit() {
    this.subscribeToFilterState();
  }

  subscribeToFilterState(): void {
    this.searchFacade.filtersState$.pipe(takeUntil(this.unsubscribe)).subscribe((filterState) => {
      const filterValue = filterState[this.filterType];
      const issetFilter = this.filters.find((filter) => filter.key === filterValue);
      this.isManufProductLineActive = filterState.manufProductLine !== null;
      this.activeValue = issetFilter ? filterValue : DEFAULT_FILTER_VALUE;
    });
  }

  onValueChanged(selectEvent: DxSelectBoxTypes.ValueChangedEvent) {
    if (selectEvent.event) {
      setTimeout(() => {
        const element = this.selectBox?.element?.nativeElement as HTMLElement;
        const input: HTMLInputElement | null = element?.querySelector('input.dx-texteditor-input');
        input?.blur();
      }, 200);
    }

    if (selectEvent.value === this.activeValue && selectEvent.value !== DEFAULT_FILTER_VALUE) {
      return;
    }

    this.width = undefined;
    this.searchControlService.setIgnoreToggle(false);

    if (!this.isManufProductLineActive || selectEvent.event) {
      this.activeValue = selectEvent.value;
      this.previousValue = selectEvent.value;
      selectEvent.event?.stopPropagation();
      this.queryParamsService.setFilterQuery(
        this.filterType,
        selectEvent.value === DEFAULT_FILTER_VALUE ? null : selectEvent.value
      );
    }
  }

  onOpened(): void {
    const element = this.selectBox?.element?.nativeElement as HTMLElement;
    if (element) {
      this.width = element.offsetWidth;
    }
    this.isExpanded = true;
    this.previousValue = this.activeValue;
    this.activeValue = null;
  }

  onClosed(): void {
    this.isExpanded = false;
    if (this.activeValue === null || this.activeValue === undefined) {
      this.activeValue = this.previousValue ?? DEFAULT_FILTER_VALUE;
    }

    setTimeout(() => {
      this.noDataText = '';
      this.selectBox.instance.option('searchValue', '');
      this.selectBox.instance.option('dataSource', this.filters);
    }, 0);
  }

  onSearch(e: { event: Event }) {
    const value = (e.event.target as HTMLInputElement).value;
    this.noDataText = value ? `No results found for ${value}` : 'No results found';
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  clearFilterSelection($event: MouseEvent): void {
    $event.preventDefault();
    $event.stopPropagation();

    this.activeValue = DEFAULT_FILTER_VALUE;
  }
}
