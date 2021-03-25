import { Component, ContentChild, Input, TemplateRef } from '@angular/core';

@Component({
  selector: 'mep-notification-box',
  templateUrl: './notification-box.component.html',
  styleUrls: ['./notification-box.component.scss']
})
export class NotificationBoxComponent {
  @Input() visible = true;
  @Input() heading: string;
  @Input() message: string;
  @Input() boxType: 'info' | 'warning' | 'error' = 'info';
  @Input() height = '100px';
  @Input() width = '280px';
  @ContentChild('notificationActions') notificationActions: TemplateRef<any>;

  constructor() { }
}
