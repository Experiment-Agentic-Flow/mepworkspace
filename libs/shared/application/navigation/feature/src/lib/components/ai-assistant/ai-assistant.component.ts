import { Component, computed, inject, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { AngularDraggableModule } from 'angular2-draggable';
import { AiAssistantResizeService, AiPanelSize } from '../../services/ai-assistant-resize.service';
import { IResizeEvent } from '@hcworkspace/shared/application/navigation/model';

@Component({
  selector: 'mep-ai-assistant',
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss'],
  imports: [SharedMepChatBotFeatureModule, AngularDraggableModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class AiAssistantComponent {
  private readonly aiResizeService = inject(AiAssistantResizeService);

  visible = input<boolean>(false);
  applicationName = input<string>('');
  canDestroyPopup = output();

  // Resize state
  readonly panelSize = signal<AiPanelSize>(this.aiResizeService.getStoredSize());

  readonly minWidth = this.aiResizeService.minWidth;
  readonly minHeight = this.aiResizeService.minHeight;
  readonly maxWidthPercent = this.aiResizeService.maxWidthPercent;
  readonly maxHeightPercent = this.aiResizeService.maxHeightPercent;
  readonly maxWidth = computed(() => window.innerWidth * this.maxWidthPercent);
  readonly maxHeight = computed(() => window.innerHeight * this.maxHeightPercent);

  onResizeStop(event: IResizeEvent): void {
    const newSize: AiPanelSize = { width: event.size.width, height: event.size.height };
    this.panelSize.set(newSize);
    this.aiResizeService.saveSize(newSize);
  }

  closePopUp(): void {
    this.canDestroyPopup.emit();
  }
}
