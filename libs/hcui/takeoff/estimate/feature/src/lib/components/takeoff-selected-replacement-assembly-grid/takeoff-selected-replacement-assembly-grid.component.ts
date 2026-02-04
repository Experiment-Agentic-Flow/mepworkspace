import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffApiService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import {
  MEPGridComponent,
  MEPGridOptions,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { finalize } from 'rxjs';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './configuration/takeoff-selected-replacement-assembly-grid-column-definition';
import { TakeoffSelectedReplacementAssemblyGridConfig } from './configuration/takeoff-selected-replacement-assembly-grid.config';

@Component({
  selector: 'mep-takeoff-selected-replacement-assembly-grid',
  templateUrl: './takeoff-selected-replacement-assembly-grid.component.html',
  styleUrls: ['./takeoff-selected-replacement-assembly-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
  providers: [TakeoffSelectedReplacementAssemblyGridConfig, TakeoffSelectedReplacementAssemblyGridColumnDefinition],
})
export class TakeoffSelectedReplacementAssemblyGridComponent implements OnInit, OnChanges {
  @Input() selectedReplacementAssembly: EstimateLineItem;
  @Input() originalAssemblyLengthAndCount: { length: number; count: number };
  @Input() set showMepBusy(value: boolean) {
    this.applyLoadingState(value);
  }
  @Output() showMepBusyChange = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  dataSource: DataSource;

  private gridConfig = inject(TakeoffSelectedReplacementAssemblyGridConfig);
  private assembliesTakeoffApi = inject(AssembliesTakeoffApiService);
  private assemblyMapperService = inject(AssemblyMapperService);
  private destroyRef = inject(DestroyRef);

  constructor() {
    this.gridOptions = this.gridConfig.options;
  }

  ngOnChanges(): void {
    this.updateDataSource();
  }

  ngOnInit(): void {
    this.createDataSource([{ id: null } as EstimateLineItem]);
  }

  updateDataSource(): void {
    if (!this.selectedReplacementAssembly?.children?.length || !this.originalAssemblyLengthAndCount) {
      // Reset to empty state when no valid assembly is selected
      this.createDataSource([{ id: null } as EstimateLineItem]);
      this.mepGrid?.dxGrid?.instance.refresh();
      this.showMepBusyChange.emit(false);
      return;
    }

    const { length, count } = this.originalAssemblyLengthAndCount;

    const assemblyItems = this.selectedReplacementAssembly.children.map((child) => {
      const item = this.assemblyMapperService.mapEstimateLineItemToAssemblyItem(child, count, length);
      const totalQuantity = this.calculateTotalQuantity(item, length, count);

      return {
        ...item,
        totalQuantity,
        priceQuantity: this.normalizeQuantity(item.priceQuantity),
        laborQuantity: this.normalizeQuantity(item.laborQuantity),
      };
    });

    this.assembliesTakeoffApi
      .calculateLengthCountAssemblyPriceLabor(length, count, assemblyItems)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.showMepBusyChange.emit(false))
      )
      .subscribe((assemblyPriceAndLabor) => {
        const updatedAssembly: EstimateLineItem = {
          ...this.selectedReplacementAssembly,
          laborTotal: assemblyPriceAndLabor.totalLabor,
          priceTotal: assemblyPriceAndLabor.totalPrice,
        };

        this.createDataSource([updatedAssembly]);
      });
  }

  private createDataSource(data: EstimateLineItem[]): void {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: data,
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }

  private calculateTotalQuantity(item: AssemblyItem, length: number, count: number): number {
    switch (item.calculationBase) {
      case CalculationBaseType.Count:
        return (item.quantity * count) / item.frequency;
      case CalculationBaseType.Length:
        return (item.quantity * length) / item.frequency;
      case CalculationBaseType.Absolute:
        return item.quantity;
      default:
        return item.totalQuantity ?? 0;
    }
  }

  private normalizeQuantity(value: number | undefined): number {
    return Number.isFinite(value) && value ? value : 1;
  }

  private applyLoadingState(show: boolean): void {
    if (!this.mepGrid?.dxGrid?.instance) return;

    if (show) {
      this.mepGrid.dxGrid.instance.beginCustomLoading('');
    } else {
      this.mepGrid.dxGrid.instance.endCustomLoading();
    }
  }
}
