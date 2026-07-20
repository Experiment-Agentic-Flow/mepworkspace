import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastConfig, ToastMode } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Component({
  selector: 'mep-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  standalone: false,
})
export class ToastComponent implements OnInit {
  @Input() toastConfig: ToastConfig;
  @Output() showToastNotificationChange: EventEmitter<boolean> = new EventEmitter<boolean>();
  toastMode = ToastMode;

  ngOnInit(): void {
    setTimeout(() => {
      this.showToastNotificationChange.emit(false);
    }, 6000);
  }
}
