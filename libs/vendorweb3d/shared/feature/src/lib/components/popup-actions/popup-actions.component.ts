import { Component, Input, Output, EventEmitter } from '@angular/core';
import { PopupActionsConfig, PopupType } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-popup-actions',
  templateUrl: './popup-actions.component.html',
  styleUrl: './popup-actions.component.scss',
})
export class PopupActionsComponent {
  readonly availablePopupTypes = PopupType;
  @Input() buttonConfig: PopupActionsConfig;
  @Input() popupType: string;
  @Output() add: EventEmitter<void> = new EventEmitter<void>();
  @Output() clear: EventEmitter<boolean> = new EventEmitter<boolean>();

  action() {
    switch (this.popupType) {
      case PopupType.Product:
        this.add.emit();
        break;
      case PopupType.DownloadList:
        this.clear.emit();
        break;
    }
  }
}
