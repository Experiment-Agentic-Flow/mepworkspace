import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-wbs-chip',
  templateUrl: './wbs-chip.component.html',
  styleUrls: ['./wbs-chip.component.scss'],
})
export class WbsChipComponent implements OnInit {
  @Input() selectedItem: WbsNodeExtended;
  @Input() isSimpleMode = false;
  @Output() chipRemoved = new EventEmitter<WbsNodeExtended>();

  constructor() {}

  ngOnInit(): void {}

  onChipRemoval() {
    this.chipRemoved.emit(this.selectedItem);
  }
}
