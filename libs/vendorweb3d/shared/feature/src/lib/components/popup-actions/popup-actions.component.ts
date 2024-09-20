import { Component, Input } from '@angular/core';
import { PopupActionsConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-popup-actions',
  templateUrl: './popup-actions.component.html',
  styleUrl: './popup-actions.component.scss',
})
export class PopupActionsComponent {
  @Input() buttonConfig: PopupActionsConfig;
}
