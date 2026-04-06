import { DecimalPipe } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, linkedSignal } from '@angular/core';
import { DxDataGridModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import {
  IGNORE_TARGET_FIELD,
  MAPPING_STEP_SOURCE_ICON,
  MappingField,
  MappingSource,
  MappingStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-mapping-step',
  imports: [DecimalPipe, DxDataGridModule, DxTagBoxModule, DxTooltipModule],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

  private readonly fileMapping = toSignal(this.fileProcessingFacade.fileMapping$);
  readonly mappingRows = linkedSignal(() => this.fileMapping()?.fieldMappings ?? []);
  readonly defaultTargetFields = toSignal(this.fileProcessingFacade.targetFields$, { initialValue: [] });
  readonly suggestedTargetFields = toSignal(this.fileProcessingFacade.suggestedTargetFields$, { initialValue: [] });

  readonly mappingSource = MappingSource;
  readonly MAPPING_STEP_SOURCE_ICON = MAPPING_STEP_SOURCE_ICON;
  readonly mappingStepStatus = MappingStepStatus;
  readonly IGNORE_TARGET_FIELD = IGNORE_TARGET_FIELD;

  readonly targetFields = computed(() => [
    { key: '', items: [IGNORE_TARGET_FIELD] },
    ...(this.suggestedTargetFields().length > 0 ? [{ key: 'Suggested', items: this.suggestedTargetFields() }] : []),
    { key: '', items: this.defaultTargetFields() },
  ]);

  ngOnInit(): void {
    this.fileProcessingFacade.getTargetFields();
    this.fileProcessingFacade.getSuggestedTargetFields();
    this.fileProcessingFacade.getFileMapping('sampleFileId');
  }

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingStepStatus.Ignored;
    }
    return rowData.targetFields?.length > 0 ? MappingStepStatus.Mapped : MappingStepStatus.Unmapped;
  };

  getConfidenceTier(confidence: number): string {
    if (confidence >= 0.9) {
      return 'high';
    }
    if (confidence >= 0.1) {
      return 'medium';
    }
    return 'low';
  }

  removeTag(rowData: MappingField, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    this.mappingRows.update((rows) =>
      rows.map((row) =>
        row === rowData ? { ...row, targetFields: row.targetFields.filter((f) => f !== tagValue) } : row
      )
    );
  }

  onTargetFieldsChanged(rowIndex: number, value: string[]): void {
    this.mappingRows.update((rows) => {
      const wasIgnored = rows[rowIndex].targetFields.includes(IGNORE_TARGET_FIELD.name);
      const hasIgnore = value.includes(IGNORE_TARGET_FIELD.name);

      let newTargetFields: string[];
      if (!wasIgnored && hasIgnore) {
        newTargetFields = [IGNORE_TARGET_FIELD.name];
      } else if (wasIgnored && value.length > 1) {
        newTargetFields = value.filter((v) => v !== IGNORE_TARGET_FIELD.name);
      } else {
        newTargetFields = [...value];
      }

      return rows.map((row, i) => (i === rowIndex ? { ...row, targetFields: newTargetFields } : row));
    });
  }
}
