import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-toggle-button',
  templateUrl: './toggle-button.component.html',
  styleUrls: ['./toggle-button.component.scss'],
})
export class ToggleButtonComponent implements OnInit {
  @Input() isVisible = false;
  @Input() isDisabled = false;
  @Input() toggleValue: boolean;
  @Input() labelValue: string;
  @Output() toggleClicked = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit(): void {}

  switchValueChanged(event) {
    this.toggleClicked.emit(event.value);
  }
}
