import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { WaitingTextLogic } from '@hcworkspace/ecui/utils-common';
import { NgClass } from '@angular/common';

@Component({
  selector: 'waiting-text',
  templateUrl: './waiting-text.component.html',
  styleUrls: ['./waiting-text.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass],
})
export class WaitingTextComponent {
  @Input() waitingTextLogic: WaitingTextLogic;
  @Input() id: string;
  @Input() isCssMedium = false;
  @Input() isCssNoBorder = false;
  @Input() isflatBorder = false;
  @Input() isTextAlign = false;
  @Input() backgroundColor: string;

  get getBackgroundColor() {
    if (this.backgroundColor) {
      return this.backgroundColor;
    } else {
      return 'white';
    }
  }
}
