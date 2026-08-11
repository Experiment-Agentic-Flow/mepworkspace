import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { BehaviorSubject } from 'rxjs';
import { isDetectedInUseNotVerified } from '../../services/scale-detection.utils';

@Component({
  selector: 'mep-found-scale-ai-notification',
  templateUrl: './found-scale-ai-notification.component.html',
  styleUrl: './found-scale-ai-notification.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FoundScaleAiNotificationComponent {
  private readonly SKIP_STORAGE_KEY = 'skipFoundAIScalePopup';
  private readonly showAgain = !this.sessionStorage.get<boolean>(this.SKIP_STORAGE_KEY);
  private checked = false;

  readonly activeDrawing = input<Drawing>(undefined);
  readonly isDetectedInUseNotVerified = computed(() => isDetectedInUseNotVerified(this.activeDrawing()));
  readonly showAgain$ = new BehaviorSubject<boolean>(this.showAgain);

  constructor(
    private drawingFacade: DrawingsFacade,
    private sessionStorage: SessionStorageService
  ) {}

  onCancelClicked() {
    this.drawingFacade.setScaleDetectionVerified(this.activeDrawing().id, true);
    this.sessionStorage.set(this.SKIP_STORAGE_KEY, this.checked);
    this.showAgain$.next(!this.checked);
  }

  onChecked() {
    this.checked = !this.checked;
  }
}
