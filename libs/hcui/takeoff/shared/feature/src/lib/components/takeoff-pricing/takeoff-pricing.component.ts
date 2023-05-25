import { getCurrencySymbol } from '@angular/common';
import { Component, forwardRef, Input, OnDestroy, OnInit } from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { debounce, debounceTime, map, take, takeUntil, tap } from 'rxjs/operators';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';

@Component({
  selector: 'mep-takeoff-pricing',
  templateUrl: './takeoff-pricing.component.html',
  styleUrls: ['./takeoff-pricing.component.scss'],
  providers: [
    TakeoffPricingGridColumnDefinition,
  ],
})
export class TakeoffPricingComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  @Input() currency: string;
  @Input() priceColumnCaption: string = null;
  @Input() showPriceQuantity: boolean = true;
  unsubscribe$ = new Subject();
  
  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private columnDefinitions: TakeoffPricingGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.columnDefinitions.price.caption = `${this.priceColumnCaption ?? this.translocoService.translate('sharedTakeoffFeature.takeoffPricing.price')}  (${getCurrencySymbol(this.currency,'narrow')})`;
    this.columnDefinitions.priceQuantity.caption = this.translocoService.translate('sharedTakeoffFeature.takeoffPricing.priceUnit');
    this.columnDefinitions.priceTotal.caption = `${this.translocoService.translate('sharedTakeoffFeature.takeoffPricing.totalPrice')}  (${getCurrencySymbol(this.currency,'narrow')})`;

    const columnsList = this.showPriceQuantity ?
      [this.columnDefinitions.price, this.columnDefinitions.priceQuantity, this.columnDefinitions.priceTotal] :
      [this.columnDefinitions.price, this.columnDefinitions.priceTotal];

    if(!this.showPriceQuantity) {
      this.columnDefinitions.price.width = "50%";
      this.columnDefinitions.priceTotal.width = "50%";
    }

    this.gridOptions = createGridOptions({
      columns: columnsList,
      dataSource: new DataSource({
        load: (options) => {
          return this.takeoffPricingFacade.takeoffPricing$.pipe(
            map((pricing) => {
              return { data: pricing, totalCount: 1 }
            }),
            take(1)).toPromise();           
        }
      }),
      keyExpr: 'id',
      allowColumnReordering: false,
      allowColumnResizing: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
    });

    //console.log('gridoptions',this.gridOptions);

    this.takeoffPricingFacade.takeoffPricing$.pipe(
      takeUntil(this.unsubscribe$)).subscribe(() => {
      (this.gridOptions.dataSource as DataSource).reload();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
