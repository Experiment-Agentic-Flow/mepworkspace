import { getCurrencySymbol } from '@angular/common';
import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SharedUserInterfaceMepGridModule,
  MEPGridOptions,
  createEditingOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from '../assembly-total-pricing-and-labor/configuration/assembly-total-pricing-and-labor-column-definition';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-stage-total-pricing-and-labor',
  templateUrl: './stage-total-pricing-and-labor.component.html',
  styleUrls: ['./stage-total-pricing-and-labor.component.scss'],
  providers: [AssemblyTotalPricingAndLaborGridColumnDefinition],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [SharedUserInterfaceMepGridModule, TranslocoModule],
})
export class StageTotalPricingAndLaborComponent {
  gridOptions: MEPGridOptions;

  private assemblyFacade = inject(AssemblyFacade);
  private columnDefinitions = inject(AssemblyTotalPricingAndLaborGridColumnDefinition);
  private translocoService = inject(TranslocoService);
  private estimatesApi = inject(EstimatesApi);

  constructor() {
    this.columnDefinitions.priceTotal.caption = `${this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyTotalPricingAndLabor.totalPrice'
    )}  (${getCurrencySymbol(this.estimatesApi.currency(), 'narrow')})`;
    const columnsList = [this.columnDefinitions.laborTotal, this.columnDefinitions.priceTotal];

    this.gridOptions = createGridOptions({
      columns: columnsList,
      dataSource: [],
      allowColumnResizing: true,
      allowColumnReordering: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });

    this.gridOptions.selection.mode = 'none';
  }

  dataSource = computed(() => {
    const header = this.assemblyFacade.selectedStageHeader();
    return [
      {
        laborTotal: header?.totalLabor ?? 0,
        priceTotal: header?.totalPrice ?? 0,
      },
    ];
  });
}
