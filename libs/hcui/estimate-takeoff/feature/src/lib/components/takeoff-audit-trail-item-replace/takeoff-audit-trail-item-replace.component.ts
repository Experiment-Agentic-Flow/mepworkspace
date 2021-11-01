import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-takeoff-audit-trail-item-replace',
  templateUrl: './takeoff-audit-trail-item-replace.component.html',
  styleUrls: ['./takeoff-audit-trail-item-replace.component.scss'],
})
export class TakeoffAuditTrailItemReplaceComponent implements OnInit {
  isSpinnerVisible = false;
  @Input() isOpen = false;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() closeAuditTrailItemReplace = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}

  onCloseAuditTrailItemReplace() {
    this.closeAuditTrailItemReplace.emit();
    this.closePanel();
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onCloseAuditTrailItemReplace();
    }
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }
}
