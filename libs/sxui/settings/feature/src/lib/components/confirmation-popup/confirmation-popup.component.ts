import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ConfirmationPopUp } from '@hcworkspace/sxui/settings/model';

@Component({
  selector: 'mep-settings-confirmation-popup',
  templateUrl: './confirmation-popup.component.html',
  styleUrls: ['./confirmation-popup.component.scss'],
  standalone: false,
})
export class ConfirmationPopupComponent implements OnInit {
  readonly translationBaseSelector = 'settings.settings';
  @Input() popUpData: ConfirmationPopUp;
  @Output() cancel = new EventEmitter<any>();
  @Output() confirm = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {}

  OnCancelBtnClick() {
    this.cancel.emit();
  }

  onConfirmBtnClick() {
    this.confirm.emit();
  }
}
