import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { DxDataGridModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import {
  IGNORE_TARGET_FIELD,
  MAPPING_STEP_SOURCE_ICON,
  MappingSource,
  MappingStepStatus,
  TargetField,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-mapping-step',
  imports: [DxDataGridModule, DxTagBoxModule, DxTooltipModule],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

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

  gridStore = [
    {
      sourceField: 'Field1',
      sampleValues: ['Value1', 'Value2', 'Value3'],
      targetFields: [],
      ignored: false,
      source: MappingSource.Manual,
      suggestedTargetFields: [
        {
          name: 'SuggestedTargetField1',
          confidence: 0.9,
        },
      ],
    },
    {
      sourceField: 'Field2',
      sampleValues: ['Value1', 'Value2', 'Value3'],
      targetFields: ['TargetField1', 'TargetField2', 'TargetField3'],
      ignored: true,
      source: MappingSource.Ai,
      suggestedTargetFields: [
        {
          name: 'SuggestedTargetField2',
          confidence: 0.9,
        },
      ],
    },
    {
      sourceField: 'Field3',
      sampleValues: ['Value1', 'Value2', 'Value3'],
      targetFields: ['TargetField1', 'TargetField2', 'TargetField3'],
      ignored: false,
      source: MappingSource.Dictionary,
      suggestedTargetFields: [
        {
          name: 'SuggestedTargetField3',
          confidence: 0.9,
        },
      ],
    },
  ];

  ngOnInit(): void {
    this.fileProcessingFacade.getTargetFields();
  }

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      return MappingStepStatus.Ignored;
    }
    return rowData.targetFields?.length > 0 ? MappingStepStatus.Mapped : MappingStepStatus.Unmapped;
  };

  removeTag(rowData: { targetFields: string[] }, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    rowData.targetFields = rowData.targetFields.filter((f) => f !== tagValue);
  }

  onTargetFieldsChanged(rowIndex: number, value: string[]): void {
    this.gridStore[rowIndex].targetFields = value;
  }
}
