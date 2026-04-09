import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import { CalculationSourceField, FileCalculation } from '@hcworkspace/building-materials/file-processing/model';

interface FileCalculationGridRow {
  targetField: string;
  dataType: string;
  sourceFieldName: string;
  sourceSampleValuesText: string;
  formula: string | null;
}

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [DxDataGridModule],
  templateUrl: './business-rules-configuration-step.component.html',
  styleUrls: ['./business-rules-configuration-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRulesConfigurationStepComponent {
  readonly formulaTooltips = signal<Record<string, string>>({});
  readonly calculations: FileCalculation[] = [
    {
      targetField: 'GTIN',
      dataType: 'String (Text)',
      sourceFields: [
        {
          name: '12 digits UPC',
          sampleValues: ['690291087745', '690291087639', '690291087647'],
        },
      ],
      formula: 'LPAD(COALESCE(NULLIF(TRIM("12 Digit UPC"), ""), TRIM("UPC")), 14, "0")',
    },
    {
      targetField: 'VENDOR_CATALOG_NO',
      dataType: 'String (Text)',
      sourceFields: [
        {
          name: '10 Digit Part Number',
          sampleValues: ['0161012206', '0161000201', '0161002201'],
        },
      ],
      formula:
        'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO  LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO  LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO ',
    },
    {
      targetField: 'PS_GROUP',
      dataType: 'String (Text)',
      sourceFields: [
        {
          name: 'P.C.',
          sampleValues: ['006', '0048', '0068'],
        },
      ],
      formula: null,
    },
    {
      targetField: 'COL3',
      dataType: 'Number (Decimal)',
      sourceFields: [
        {
          name: 'List Price Effective March 10, 2025',
          sampleValues: ['$36.65', '$53.28', '$41.24'],
        },
      ],
      formula: 'List Price Effective March 10, 2025 * 0.9',
    },
    {
      targetField: 'INDV_WEIGHT',
      dataType: 'Number (Decimal)',
      sourceFields: [
        {
          name: 'WT.',
          sampleValues: ['0.304', '0.375', '0.324'],
        },
      ],
      formula: 'NULLIF("Wt.", 0.01)',
    },
  ];

  readonly gridRows: FileCalculationGridRow[] = this.calculations.map((calculation) => {
    const sourceFieldNames = calculation.sourceFields.map((field: CalculationSourceField) => field.name);
    const sampleValues = calculation.sourceFields
      .flatMap((field: CalculationSourceField) => field.sampleValues)
      .slice(0, 3);

    return {
      targetField: calculation.targetField,
      dataType: calculation.dataType,
      sourceFieldName: sourceFieldNames.join(', '),
      sourceSampleValuesText: sampleValues.join(', '),
      formula: calculation.formula ?? null,
    };
  });

  checkFormulaOverflow(event: MouseEvent, formula: string | null, targetField: string): void {
    if (!formula) {
      return;
    }

    const box = event.currentTarget as HTMLElement;
    const textEl = box.querySelector('.formula-text') as HTMLElement | null;

    if (textEl && textEl.scrollWidth > textEl.offsetWidth) {
      this.formulaTooltips.update((prev) => ({ ...prev, [targetField]: formula }));
    }
  }
}
