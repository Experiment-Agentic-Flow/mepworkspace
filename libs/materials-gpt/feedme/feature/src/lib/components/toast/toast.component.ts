import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastConfig, ToastMode } from '@hcworkspace/materials-gpt/feedme/model';


@Component({
  selector: 'mep-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  standalone: true,
  imports: [CommonModule],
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
