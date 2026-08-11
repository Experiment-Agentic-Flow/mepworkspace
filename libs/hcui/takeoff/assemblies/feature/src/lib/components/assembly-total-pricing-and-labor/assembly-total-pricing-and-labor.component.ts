import { getCurrencySymbol } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TakeoffLaborFacade, TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import {
  SharedUserInterfaceMepGridModule,
  MEPGridComponent,
  MEPGridOptions,
  createEditingOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AssemblyTotalPricingAndLaborGridColumnDefinition } from './configuration/assembly-total-pricing-and-labor-column-definition';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-assembly-total-pricing-and-labor',
  templateUrl: './assembly-total-pricing-and-labor.component.html',
  styleUrls: ['./assembly-total-pricing-and-labor.component.scss'],
  providers: [TakeoffPricingFacade, AssemblyTotalPricingAndLaborGridColumnDefinition, TakeoffLaborFacade],
  imports: [SharedUserInterfaceMepGridModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class AssemblyTotalPricingAndLaborComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  unsubscribe$ = new Subject<void>();

  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private takeoffLaborFacade: TakeoffLaborFacade,
    private columnDefinitions: AssemblyTotalPricingAndLaborGridColumnDefinition,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit(): void {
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
    combineLatest([this.takeoffPricingFacade.takeoffPricing$, this.takeoffLaborFacade.takeoffLabor$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([pricing, labor]) => {
        this.gridOptions.dataSource = [
          {
            laborTotal: labor.laborTotal,
            priceTotal: pricing.priceTotal,
          },
        ];
        this.mepGrid?.dxGrid?.instance.refresh();
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
