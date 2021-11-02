import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-takeoff-replace-item',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
})
export class TakeoffReplaceItemComponent implements OnInit {
  isSpinnerVisible = false;
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closeReplaceItemSlider = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onClose() {
    this.closeReplaceItemSlider.emit();
    this.closePanel();
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onClose();
    }
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }
}
