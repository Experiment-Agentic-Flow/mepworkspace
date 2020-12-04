import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit {
  @Input('isPanelOpen') public isPanelOpen: boolean = false;
  @Output() public closeEvent = new EventEmitter<boolean>();

  constructor() {}

  ngOnInit() {}

  closePanel() {
    this.isPanelOpen = false;
    this.closeEvent.emit(true);
  }
}
