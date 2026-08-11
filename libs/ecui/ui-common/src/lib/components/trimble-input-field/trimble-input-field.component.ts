import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'trimble-input-field',
  templateUrl: './trimble-input-field.component.html',
  styleUrls: ['./trimble-input-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [],
})
export class TrimbleInputFieldComponent implements OnInit {
  @Input() className = ''; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  @Input() type = 'text';
  @Input() errorText = undefined;
  @Input() size = '20';
  @Input() labelText = undefined;
  @Input() placeholder = '';

  constructor() {}

  ngOnInit() {
    if (this.errorText != undefined || this.errorText === '') {
      this.className = this.className.concat('--errors ');
    }
  }
}
