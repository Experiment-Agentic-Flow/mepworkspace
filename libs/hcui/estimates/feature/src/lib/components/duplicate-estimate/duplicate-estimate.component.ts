import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-duplicate-estimate',
  templateUrl: './duplicate-estimate.component.html',
  styleUrls: ['./duplicate-estimate.component.scss'],
})
export class DuplicateEstimateComponent implements OnInit {
  @Input() isPopUpVisible: boolean;

  @Output() close: EventEmitter<boolean> = new EventEmitter();

  constructor(
  ) {
  }

  ngOnInit() {
  }

  closePopUp() {
    this.close.emit(false);
    this.isPopUpVisible = false;
  }
}
