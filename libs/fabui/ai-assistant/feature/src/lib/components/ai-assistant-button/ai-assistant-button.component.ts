import { Component, inject } from '@angular/core';
import { DxTooltipModule } from 'devextreme-angular';
import { AiAssistantFacade } from '@hcworkspace/fabui/ai-assistant/data-access';

/**
 * Floating toggle button that opens/closes the AI Assistant panel.
 * Placed inside the fabui-layout navbar-right area.
 */
@Component({
  selector: 'fabui-ai-assistant-button',
  standalone: true,
  imports: [DxTooltipModule],
  templateUrl: './ai-assistant-button.component.html',
  styleUrl: './ai-assistant-button.component.scss',
})
export class AiAssistantButtonComponent {
  private readonly facade = inject(AiAssistantFacade);
  readonly isPanelOpen = this.facade.isPanelOpen;

  toggle(): void {
    if (this.facade.isPanelOpen()) {
      this.facade.closePanel();
    } else {
      this.facade.openPanel();
    }
  }
}
