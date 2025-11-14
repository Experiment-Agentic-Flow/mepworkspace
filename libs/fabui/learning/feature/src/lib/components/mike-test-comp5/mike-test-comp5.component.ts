import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { DxChartModule } from 'devextreme-angular';
import { DxChartTypes } from 'devextreme-angular/ui/chart';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

class Data {
  type: string;
  value: number;
}

@Component({
  selector: 'fabui-learning-mike-test-comp4',
  standalone: true,
  imports: [CommonModule, DxChartModule],
  templateUrl: './mike-test-comp5.component.html',
  styleUrls: ['./mike-test-comp5.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MikeTestComp5Component {
  // Feature Flag
  private featureFlagsApi = inject(FeatureFlagsApi);
  
  /**
   * Corsa_Dev_TestPage5: Feature flag for test page 5 visibility
   */
  showTestPage = this.featureFlagsApi.getFlagStatus('Corsa_Dev_TestPage5');
  
  dataSource: Data[] = [
    {
      type: 'Hours Spent',
      value: 60,
    },
  ];
  containerColor = '#fdf9e8';
  barColor = '#f9eec2';
  barWidth = 120;
  chartName = 'Hours Spent';
  barEndValue = 80;

  customizeLabel: DxChartTypes.Properties['customizeLabel'] = ({ value }) => {
    return {
      visible: true,
      position: 'inside',
      customizeText: this.customizeText,
      font: { color: 'black', size: 10, weight: 600 },
      backgroundColor: this.barColor,
    };
  };
  customizeText: DxChartTypes.ValueAxisLabel['customizeText'] = ({ valueText }) => `${valueText}h`;

  // customizeTooltip = ({ valueText, seriesName }) => ({
  //   text: `${valueText}h`,
  // });
}
