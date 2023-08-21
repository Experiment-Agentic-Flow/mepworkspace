import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { MaterialDetailsUtils } from '../material-details-utils';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-flat-sheet-price-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'flatSheetPriceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    {{ formatFlatSheetPrice(cell.data[cell.column.dataField]) }}
    </div>
  `,
})
export class FlatSheetPriceCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  private isMetric: boolean;
  private readonly unsubscribe$ = new Subject();

  constructor(private translocoLocaleService: TranslocoLocaleService, private readonly stateService: StateService) {
    super();
  }

  ngOnInit() {
    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === MaterialDetailsUtils.metricScaleUnit;
    })
  }

  public formatFlatSheetPrice = (value) => {
   return MaterialDetailsUtils.convertMetricToImperial(this.translocoLocaleService, value, MaterialDetailsUtils.KgToLbFactor, this.isMetric);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
