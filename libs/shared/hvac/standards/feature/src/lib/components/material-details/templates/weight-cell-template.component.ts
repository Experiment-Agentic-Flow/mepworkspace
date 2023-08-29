import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { StateService } from 'libs/shared/hvac/hvac-settings/feature/src/lib/application-services/state.service';
import { MaterialDetailsUtils } from '../material-details-utils';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-weight-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'weightTemplate'" 
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    {{ formatWeight(cell.data[cell.column.dataField]) }}
    </div>
  `,
})
export class WeightCellTemplateComponent extends BaseCellTemplateComponent implements OnInit, OnDestroy {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly unsubscribe$ = new Subject();
  private isMetric: boolean;

  constructor(private readonly translocoLocaleService: TranslocoLocaleService, private readonly stateService: StateService) {
    super();
  }

  ngOnInit() {
    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === MaterialDetailsUtils.metricScaleUnit;
    })
  }

  formatWeight = (value) => {
    return MaterialDetailsUtils.convertMetricToImperial(this.translocoLocaleService, value, MaterialDetailsUtils.kgPerSqMeterToLbPerSqFootFactor, this.isMetric);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
