import { Component, ContentChild, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef } from '@angular/core';

@Component({
  selector: 'mep-toast-notification',
  templateUrl: './toast-notification.component.html',
  styleUrls: ['./toast-notification.component.scss'],
})
export class ToastNotificationComponent {
  _duration: number;

  @ContentChild('toastContent') public toastContent: TemplateRef<any>;
  @ContentChild('toastButtons') public toastButtons: TemplateRef<any>;

  @Input() isShown: boolean;
  @Input() toastType: string = 'snack-info';


  @Input()
  set duration(value: number) {
    this._duration = value;
    this.hideToast(this._duration);   
  }

  hideToast(timer: number): void {
    if (timer) {
      setTimeout(() => {
        this.isShown = false;
      }, timer);
    }
  }
}
