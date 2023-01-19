import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.scss'],
})
export class ToggleButtonComponent implements OnInit {
  @Input() isDisabled = false;
  @Input() value: boolean;
  @Input() labelValue: string;
  @Output() valueChanged = new EventEmitter<boolean>();
  @Output() click = new EventEmitter<any>();

  constructor() {}

  ngOnInit(): void {}

  switchValueChanged(event) {
    this.valueChanged.emit(event.value);
  }

  onClick(e){
    this.click.emit(e);
  }
}
