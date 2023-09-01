import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { MeasurementType, UnitConversionService } from '../../../application-services/unit-conversion.service';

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
export class FlatSheetPriceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private readonly unitConversionService: UnitConversionService) {
    super();
  }

  public formatFlatSheetPrice = (value) => {
   return this.unitConversionService.convertToDisplay(value, MeasurementType.UnitlessPerMass);
  };
}
