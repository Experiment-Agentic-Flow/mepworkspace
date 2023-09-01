import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { MeasurementType, UnitConversionService } from '../../../application-services/unit-conversion.service';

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

  constructor(private readonly unitConversionService: UnitConversionService) {
    super();
  }

  formatDimension = (value) => {
    return this.unitConversionService.convertToDisplay(value, MeasurementType.Length);
  }
}
