import { Component, ContentChild, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef } from '@angular/core';

@Component({
  selector: 'mep-toast-notification',
  templateUrl: './toast-notification.component.html',
  styleUrls: ['./toast-notification.component.scss'],
})
export class ToastNotificationComponent {

  @ContentChild('toastContent') public toastContent: TemplateRef<any>;
  @ContentChild('toastButtons') public toastButtons: TemplateRef<any>;

  @Input() isShown: boolean;
  @Input() toastType = 'snack-info';

}
