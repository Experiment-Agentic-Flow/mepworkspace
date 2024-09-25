import { Component, computed, input } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  isDetectedInUseNotVerified,
  getDrawingScaleDetectionStatus,
} from '../../services/scale-detection.utils';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Component({
  selector: 'mep-found-scale-ai-notification',
  templateUrl: './found-scale-ai-notification.component.html',
  styleUrl: './found-scale-ai-notification.component.scss',
})
export class FoundScaleAiNotificationComponent {
  readonly activeDrawing = input<Drawing>(undefined);
  readonly isDetectedInUseNotVerified = computed(() => isDetectedInUseNotVerified(this.activeDrawing()));

  constructor(private drawingFacade: DrawingsFacade) {
  }

  onCancelClicked() {
    this.drawingFacade.setScaleDetectionVerified(this.activeDrawing().id, true);
  }
}
