import { Component, OnInit, Output, EventEmitter, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-switch-rate',
  templateUrl: './switch-rate.component.html',
  styleUrls: ['./switch-rate.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SwitchRateComponent implements OnInit {
  @Input() showBlended;
  @Output() cancelSwitch: EventEmitter<any> = new EventEmitter();
  @Output() switchRate: EventEmitter<any> = new EventEmitter();

  buttonText: string;

  constructor() {}

  ngOnInit() {
    this.buttonText = this.showBlended ? 'Use Blended Rate' : 'Use line item crew rate';
  }

  onCancel(e) {
    this.cancelSwitch.emit();
  }

  onSwitch(e) {
    this.switchRate.emit();
  }
}
