import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { DxTemplateModule } from 'devextreme-angular/core';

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
    standalone: true,
    imports: [DxTemplateModule],
})
export class WeightCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private readonly unitConversionService: UnitConversionService) {
    super();
  }

  formatWeight = (value) => {

    return this.unitConversionService.convertToLocaleNumberFormat(value, MeasurementType.MassPerArea);
  }
}
