import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DimensionsGridColumnDefinition } from '../configuration/dimensions-grid-column-definition';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';

@Component({
  selector: 'mep-dimension-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'dimensionTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      class="right-align"
    >
    {{ formatDimension(cell.data[cell.column.dataField]) }}
    </div>
  `,
})
export class DimensionCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  private readonly unsubscribe$ = new Subject();
  private isMetric: boolean;

  constructor(private readonly translocoLocaleService: TranslocoLocaleService, private readonly stateService: StateService) {
    super();
  }

  ngOnInit() {
    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === DimensionsGridColumnDefinition.metricScaleUnit;
    })
  }

  formatDimension = (value) => {
    return DimensionsGridColumnDefinition.convertMetricToImperial(this.translocoLocaleService, value, DimensionsGridColumnDefinition.meterToInch, this.isMetric);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
