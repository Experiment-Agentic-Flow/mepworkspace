import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxDataGridModule, DxTagBoxModule, DxTooltipModule } from 'devextreme-angular';
import { MAPPING_STEP_SOURCE_ICON, MappingSource } from '@hcworkspace/building-materials/file-processing/model';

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

  gridStore = [
    {
      sourceField: 'Field1',
      sampleValues: ['Value1', 'Value2', 'Value3'],
      targetFields: ['TargetField1', 'TargetField2', 'TargetField3'],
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
      ignored: true,
      source: MappingSource.Dictionary,
      suggestedTargetFields: [
        {
          name: 'SuggestedTargetField3',
          confidence: 0.9,
        },
      ],
    },
  ];

  getStatus = (rowData: { ignored: boolean }): string => (rowData.ignored ? 'Ignored' : 'Active');

  removeTag(rowData: { targetFields: string[] }, tagValue: string, event: MouseEvent): void {
    event.stopPropagation();
    rowData.targetFields = rowData.targetFields.filter((f) => f !== tagValue);
  }
}
