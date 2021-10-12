import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-chip',
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss'],
})
export class ChipComponent implements OnInit {
  @Input() id = 'coloredChip';
  @Input() text: string;
  @Input() color = 'black';
  @Input() backgroundColor = '#0D6AA8';
  @Input() showClearButton = true;

  @Output() clearButtonClicked = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {}

  ngAfterViewInit() {
    const div = document.getElementById(this.id + '_chip');
    if (div) {
      div.style.color = this.color;
      div.style.backgroundColor = this.backgroundColor;
      div.style.borderColor = this.backgroundColor;
    }
  }

  onClearChipClick() {
    this.clearButtonClicked.emit(this.id);
  }
}
