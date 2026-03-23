import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { DxDataGridModule, DxTagBoxModule } from 'devextreme-angular';

@Component({
  selector: 'mep-mapping-step',
  imports: [DxDataGridModule, DxTagBoxModule],
  templateUrl: './mapping-step.component.html',
  styleUrls: ['./mapping-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MappingStepComponent {
  gridStore = [
    {
      sourceField: 'Field1',
      sampleValues: ['Value1', 'Value2', 'Value3'],
      targetFields: ['TargetField1', 'TargetField2', 'TargetField3'],
      ignored: false,
      source: 'Source1',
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
      source: 'Source2',
      suggestedTargetFields: [
        {
          name: 'SuggestedTargetField2',
          confidence: 0.9,
        },
      ],
    },
  ];

  getStatus = (rowData: { ignored: boolean }): string => (rowData.ignored ? 'Ignored' : 'Active');
}
