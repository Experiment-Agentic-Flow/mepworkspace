import {
  AfterViewInit,
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  input,
  OnDestroy,
  output,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FileGenerationFacade } from '@hcworkspace/building-materials-publications/file-generation/data-access';
import { Manufacturer, WIZARD_STEPS_TITLE } from '@hcworkspace/building-materials-publications/file-generation/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxDataGridComponent, DxDataGridModule, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { DevextremeDatagridUtils } from '../../../utils';
import { GridPagerComponent } from '../../grid-pager/grid-pager.component';

@Component({
  selector: 'mep-select-manufacturer',
  imports: [DxDataGridModule, SharedUserInterfaceMepSpinnerModule, GridPagerComponent],
  templateUrl: './select-manufacturer.component.html',
  styleUrls: ['./select-manufacturer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectManufacturerComponent implements AfterViewInit, OnDestroy {
  @ViewChild(DxDataGridComponent) private readonly dataGrid: DxDataGridComponent;

  private readonly fileGenerationFacade = inject(FileGenerationFacade);

  protected readonly title = WIZARD_STEPS_TITLE.manufacturer;

  readonly selectedValue = input<Manufacturer>(null);
  readonly publicationKey = input<number>();
  readonly manufacturerSelected = output<Manufacturer>();

  readonly manufacturers = toSignal<Manufacturer[]>(this.fileGenerationFacade.manufacturers$, { initialValue: null });
  readonly loading = computed(() => !this.manufacturers());

  protected isFilterSortingApplied = signal<boolean>(false);

  constructor() {
    effect(() => {
      if (this.publicationKey()) {
        this.fileGenerationFacade.getManufacturers(this.publicationKey());
      }
    });
  }

  manufacturerChanged(event: DxDataGridTypes.SelectionChangedEvent): void {
    this.manufacturerSelected.emit(event.selectedRowsData[0]);
  }

  resetFilters(): void {
    DevextremeDatagridUtils.clearAllFilters(this.dataGrid);
    DevextremeDatagridUtils.clearAllSorting(this.dataGrid);
    this.isFilterSortingApplied.set(false);
  }

  protected updateFilterSortingAppliedState(): void {
    const hasFilter = DevextremeDatagridUtils.hasFilterApplied(this.dataGrid);
    const hasSorting = DevextremeDatagridUtils.hasSortingApplied(this.dataGrid);
    this.isFilterSortingApplied.set(hasFilter || hasSorting);
  }

  ngAfterViewInit(): void {
    document.addEventListener('mouseover', this.onHeaderFilterItemHover, true);
  }

  private readonly onHeaderFilterItemHover = (event: MouseEvent): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('.dx-item-content.dx-list-item-content');
    if (!target) return;

    target.title = target.scrollWidth > target.offsetWidth ? target.innerText.trim() : '';
  };

  ngOnDestroy(): void {
    document.removeEventListener('mouseover', this.onHeaderFilterItemHover, true);
  }
}
