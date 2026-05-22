import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  input,
  output,
  signal,
  ViewChild,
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
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SelectManufacturerComponent {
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
    const grid = this.dataGrid?.instance;
    if (!grid) {
      return;
    }

    grid.clearFilter();
    grid.clearSorting();
    this.isFilterSortingApplied.set(false);
  }

  protected updateFilterSortingAppliedState(event: DxDataGridTypes.OptionChangedEvent): void {
    const hasFilter = DevextremeDatagridUtils.hasFilterApplied(this.dataGrid);
    const hasSorting = DevextremeDatagridUtils.hasSortingApplied(event);
    this.isFilterSortingApplied.set(hasFilter || hasSorting);
  }
}
