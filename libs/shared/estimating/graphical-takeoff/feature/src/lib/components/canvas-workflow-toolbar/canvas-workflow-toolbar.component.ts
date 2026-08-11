import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WorkflowToolbarButtonsConfig } from './workflow-toolbar-buttons.config';
import { SharedGraphicalTakeoffConfig } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-canvas-workflow-toolbar',
  templateUrl: './canvas-workflow-toolbar.component.html',
  styleUrls: ['./canvas-workflow-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CanvasWorkflowToolbarComponent {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly config = inject(WorkflowToolbarButtonsConfig);
  private readonly sharedGraphicalTakeoffConfig = inject(SharedGraphicalTakeoffConfig);

  readonly enableAutoCountTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_AutoCount');

  readonly navButtonsDataSources = computed(() => {
    const customWorkFlowToolbarButtons = this.sharedGraphicalTakeoffConfig.customWorkflowToolbarButtons();

    const workflowButtons = [
      [this.config.annotationDetails],
      [
        this.enableAutoCountTool() && this.config.autoCount,
        this.config.drawingCompare,
        this.config.renameCurrentDrawing,
      ].filter(Boolean),
      [this.config.manageLayers],
    ];

    if (customWorkFlowToolbarButtons?.length > 0) {
      workflowButtons.splice(1, 0, customWorkFlowToolbarButtons);
    }

    return workflowButtons;
  });
}
