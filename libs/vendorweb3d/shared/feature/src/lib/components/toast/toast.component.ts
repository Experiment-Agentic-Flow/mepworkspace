import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LinkMessage, ToastConfig } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  @Input() toastConfig: ToastConfig;
  @Output() reviewList: EventEmitter<void> = new EventEmitter<void>();
  @Output() reviewHistory: EventEmitter<void> = new EventEmitter<void>();
  toastLinkMessage = LinkMessage;

  reviewDownloadList() {
    this.reviewList.emit();
  }

  reviewDownloadHistory() {
    this.reviewHistory.emit();
  }
}
