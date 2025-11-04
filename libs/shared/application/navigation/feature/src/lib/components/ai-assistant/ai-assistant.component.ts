import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'mep-ai-assistant',
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss'],
  imports: [CommonModule],
  standalone: true,
})
export class AiAssistantComponent {
  visible = input<boolean>(false);
  canDestroyPopup = output();

  closePopUp() {
    this.canDestroyPopup.emit();
  }
}
