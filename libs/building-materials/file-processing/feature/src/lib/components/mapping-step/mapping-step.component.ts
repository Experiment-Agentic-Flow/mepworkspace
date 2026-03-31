import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxDataGridModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import {
  MAPPING_STEP_SOURCE_ICON,
  MappingSource,
  MappingStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-mapping-step',
  imports: [DxDataGridModule, DxTagBoxModule, DxTooltipModule],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent {
  readonly mappingSource = MappingSource;
  readonly MAPPING_STEP_SOURCE_ICON = MAPPING_STEP_SOURCE_ICON;
  readonly mappingStepStatus = MappingStepStatus;
  readonly IGNORE_FIELD = 'Ignore field';

  mockedTargetFields = [
    { key: '', items: ['Ignore field'] },
    { key: 'Suggested', items: ['SuggestedField1', 'SuggestedField2'] },
    { key: '', items: ['TargetField1', 'TargetField2', 'TargetField3'] },
  ];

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

  getStatus = (rowData: { ignored: boolean; targetFields: string[] }): string => {
    if (rowData.ignored || rowData.targetFields?.includes(this.IGNORE_FIELD)) {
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
