import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'trimble-button',
  templateUrl: './trimble-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./trimble-button.component.scss'],
})
export class TrimbleButtonComponent implements OnInit {
  @Input() className = ''; // default value if none is passed
  @Input() type = 'button'; // default value if none is passed
  @Input() disabled = false; // default value if none is passed
  @Output() onClick = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {}

  onButtonClick($event) {
    this.onClick.emit($event);
  }
}
