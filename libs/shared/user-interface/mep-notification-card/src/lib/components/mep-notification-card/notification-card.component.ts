import { Component, ContentChild, Input, TemplateRef, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-notification-card',
  templateUrl: './notification-card.component.html',
  styleUrls: ['./notification-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NotificationCardComponent {
  @Input() visible = true;
  @Input() heading: string;
  @Input() message: string;
  @Input() cardType: 'info' | 'warning' | 'error' = 'info';
  @Input() height = '100px';
  @Input() width = '280px';
  @ContentChild('notificationActions') notificationActions: TemplateRef<any>;

  constructor() {}
}
