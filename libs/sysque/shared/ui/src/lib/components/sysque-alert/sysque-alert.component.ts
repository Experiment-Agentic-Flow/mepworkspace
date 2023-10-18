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
  @Input() isShow: boolean;

  imagePath: string;
  classList: string;
  altText: string;
  @Output() closeButtonClicked = new EventEmitter();    

  onCloseButtonClicked() {
    this.closeButtonClicked.emit();
  }

  onDismissClick() {
    this.hideAlert();
    this.closeButtonClicked.emit(true);
  }

  hideAlert() {
    this.message = '';
    this.imagePath = '';
    this.classList='';
    this.alertType = '';
    this.isShow = false;
    this.isDissmisible = false;
  }

  getClassType() {
    if (this.alertType === 'success') {      
      this.imagePath = 'assets/img/Success.png';
      this.altText = 'success';
      this.classList="sysque-alert-content success";
    } else if (this.alertType === 'error') {
      this.imagePath = 'assets/img/Error.png';
      this.altText = 'error';
      this.classList="sysque-alert-content error";
    } else if (this.alertType === 'warning') {
      this.imagePath = 'assets/img/Warning.png';
      this.altText = 'warning';
      this.classList="sysque-alert-content warning";
    } else if (this.alertType === 'info') {
      this.imagePath = 'assets/img/Information.png';
      this.altText = 'info';
      this.classList="sysque-alert-content info";
    }    
    return this.classList;
  }
}
