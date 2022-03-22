import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-scale-change-notification-toast',
  templateUrl: './scale-change-notification-toast.component.html',
  styleUrls: ['./scale-change-notification-toast.component.css']
})
export class ScaleChangeNotificationToastComponent implements OnInit {

  @Input() isShown: boolean;

  @Output() scaleChangeNotificationCancelled = new EventEmitter();
  @Output() scaleChangeNotificationOk = new EventEmitter();

  constructor() { }

  ngOnInit(): void {}

  onScaleChangeOk() {
    this.scaleChangeNotificationOk.emit();
  }

  onScaleChangeCancelled() {
    this.scaleChangeNotificationCancelled.emit();
  }

}
