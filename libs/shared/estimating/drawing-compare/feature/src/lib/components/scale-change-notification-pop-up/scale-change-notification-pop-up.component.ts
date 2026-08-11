import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-scale-change-notification-pop-up',
  templateUrl: './scale-change-notification-pop-up.component.html',
  styleUrls: ['./scale-change-notification-pop-up.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScaleChangeNotificationPopUpComponent implements OnInit {
  @Input() visible: boolean;

  @Output() scaleChangeNotificationCancelled = new EventEmitter();
  @Output() scaleChangeNotificationOk = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onScaleChangeOk() {
    this.scaleChangeNotificationOk.emit();
  }

  onScaleChangeCancelled() {
    this.scaleChangeNotificationCancelled.emit();
  }
}
