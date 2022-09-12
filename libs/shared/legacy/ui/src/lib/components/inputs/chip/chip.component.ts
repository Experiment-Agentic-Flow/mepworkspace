import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-chip',
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss'],
})
export class ChipComponent {
  @Input() id = 'coloredChip';
  @Input() text: string;
  @Input() color = 'black';
  @Input() backgroundColor = '#0D6AA8';
  @Input() borderColor = '';
  @Input() showClearButton = true;

  @Output() clearButtonClicked = new EventEmitter<string>();

  constructor() {}

  onClearChipClick() {
    this.clearButtonClicked.emit(this.id);
  }

  setupBorderColor() {
    if(this.borderColor === ''){
      return this.backgroundColor;
    } else {
      return this.borderColor;
    }
  }
}
