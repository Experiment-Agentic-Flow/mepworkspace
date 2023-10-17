import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-alert',
  templateUrl: './sysque-alert.component.html',
  styleUrls: ['./sysque-alert.component.scss'],
})
export class SysqueAlertComponent {
  @Input() message: string;
  @Input() isDissmisible: boolean;
  @Input() type: string;
  @Output() closeButtonClicked = new EventEmitter();

  onCloseButtonClicked() {
    this.closeButtonClicked.emit();
  }

  onDismissClick(){
    this.hideAlert();
  }

  hideAlert() {
    this.message = '';
  }
}
