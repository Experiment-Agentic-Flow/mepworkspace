import { Component, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-notification-box',
  templateUrl: './notification-box.component.html',
  styleUrls: ['./notification-box.component.scss']
})
export class NotificationBoxComponent {
  @Input() title: string;
  @Input() heading: string;
  @Input() message: string;
  @Input() notificationType: 'info' | 'warning' | 'error' = 'info';

  constructor() {
  }
}
