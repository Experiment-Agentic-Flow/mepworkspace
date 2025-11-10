import { Component, computed } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WorkflowToolbarButtonsConfig } from './workflow-toolbar-buttons.config';

@Component({
    selector: 'mep-canvas-workflow-toolbar',
    templateUrl: './canvas-workflow-toolbar.component.html',
    styleUrls: ['./canvas-workflow-toolbar.component.scss'],
    standalone: false
})
export class CanvasWorkflowToolbarComponent {
  readonly enableAutoCountTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_AutoCount');

  readonly navButtonsDataSources = computed(() => {
    return [
      [this.config.annotationDetails],
      ...(this.config.additionalToolbarButtons.length
        ? [this.config.additionalToolbarButtons]
        : []),
      [
        this.enableAutoCountTool() && this.config.autoCount,
        this.config.drawingCompare,
        this.config.renameCurrentDrawing,
      ].filter(Boolean),
      [this.config.manageLayers],
    ]
  });

  constructor(
    private config: WorkflowToolbarButtonsConfig,
    private featureFlagsApi: FeatureFlagsApi
  ) {}
}
