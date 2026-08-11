import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { LinkMessage, ToastConfig, ToastMode } from '@hcworkspace/vendorweb3d/shared/model';

@Component({
  selector: 'mep-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ToastComponent implements OnInit {
  @Input() toastConfig: ToastConfig;
  @Output() reviewList: EventEmitter<void> = new EventEmitter<void>();
  @Output() reviewHistory: EventEmitter<void> = new EventEmitter<void>();
  @Output() reviewStatus: EventEmitter<void> = new EventEmitter<void>();
  @Output() showToastNotificationChange: EventEmitter<boolean> = new EventEmitter<boolean>();
  toastLinkMessage = LinkMessage;
  toastMode = ToastMode;

  ngOnInit(): void {
    setTimeout(() => {
      this.showToastNotificationChange.emit(false);
    }, 8000);
  }

  reviewDownloadList() {
    this.reviewList.emit();
  }

  reviewDownloadHistory() {
    this.reviewHistory.emit();
  }

  reviewRequestStatus() {
    this.reviewStatus.emit();
  }
}
