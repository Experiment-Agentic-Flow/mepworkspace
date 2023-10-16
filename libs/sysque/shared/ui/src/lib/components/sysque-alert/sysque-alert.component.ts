import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sysque-alert',
  templateUrl: './sysque-alert.component.html',
  styleUrls: ['./sysque-alert.component.scss'],
})
export class SysqueAlertComponent {
  @Input() message: string;
  @Input() isDissmisible: boolean;
  @Input() alertType: string;
  @Input() type: string;
  imagePath: string;
  classList: string;
  @Output() closeButtonClicked = new EventEmitter();


  onCloseButtonClicked() {
    this.closeButtonClicked.emit();
  }

  onDismissClick() {
    this.hideAlert();
  }

  hideAlert() {
    this.message = '';
  }

  getClassType() {
    if (this.alertType === 'success') {      
      this.imagePath = 'assets/img/Success.png';
      this.classList="sysque-alert-content success";
    } else if (this.alertType === 'error') {
      this.imagePath = 'assets/img/Error.png';
      this.classList="sysque-alert-content error";
    } else if (this.alertType === 'warning') {
      this.imagePath = 'assets/img/Warning.png';
      this.classList="sysque-alert-content warning";
    } else if (this.alertType === 'info') {
      this.imagePath = 'assets/img/Information.png';
      this.classList="sysque-alert-content info";
    }
    console.log(this.classList);
    return this.classList;

  }
}
