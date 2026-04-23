import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, inject, OnInit, computed } from '@angular/core';
import { DxDataGridModule } from 'devextreme-angular';
import { CalculationSourceField, DATA_TYPE_LABELS } from '@hcworkspace/building-materials/file-processing/model';
import { SampleValuesOverflowDirective } from '../../directives/sample-values-overflow.directive';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-business-rules-configuration-step',
  imports: [DxDataGridModule, SampleValuesOverflowDirective, SharedUserInterfaceMepSpinnerModule],
  templateUrl: './business-rules-configuration-step.component.html',
  styleUrls: ['./business-rules-configuration-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BusinessRulesConfigurationStepComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

  readonly dataTypeLabels = DATA_TYPE_LABELS;
  readonly formulaTooltips = signal<Record<string, string>>({});
  private readonly calculations = toSignal(this.fileProcessingFacade.calculations$);
  readonly calculationRows = computed(() => {
    return (this.calculations() ?? []).map((calculation) => {
      const sourceFieldNames = calculation.sourceFields.map((field: CalculationSourceField) => field.name).join(', ');
      const sampleValues = calculation.sourceFields.flatMap((field: CalculationSourceField) => field.sampleValues);

      return {
        ...calculation,
        sourceFieldName: sourceFieldNames,
        sampleValues,
      };
    });
  });
  readonly isLoading = computed(() => this.calculations() === undefined);

  ngOnInit(): void {
    const fileId = this.route.parent?.snapshot.paramMap.get('fileId');
    this.fileProcessingFacade.getCalculations(fileId);
  }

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
