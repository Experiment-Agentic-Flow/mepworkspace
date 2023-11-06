import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AlertType } from '../../enums/alert-types';

@Component({
  selector: 'sysque-alert',
  templateUrl: './sysque-alert.component.html',
  styleUrls: ['./sysque-alert.component.scss'],
})
export class SysqueAlertComponent {
  @Input() message: string;
  @Input() isDissmisible: boolean;
  @Input() alertType: string;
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
    this.classList = '';
    this.alertType = '';
    this.isShow = false;
    this.isDissmisible = false;
  }

  getClassType() {
    switch (this.alertType) {
      case AlertType.Success:
        this.imagePath = 'assets/img/Success.png';
        this.altText = 'success';
        this.classList = "sysque-alert-content success msg-single";
        break;
      case AlertType.Error:
        this.imagePath = 'assets/img/Error.png';
        this.altText = 'error';
        this.classList = "sysque-alert-content error msg-single";
        break;
      case AlertType.Warning:
        this.imagePath = 'assets/img/warning.png';
        this.altText = 'warning';
        this.classList = "sysque-alert-content warning msg-single";
        break;
      case AlertType.Info:
        this.imagePath = 'assets/img/Information.png';
        this.altText = 'info';
        this.classList = "sysque-alert-content info msg-single";
        break;
      case AlertType.SuccessNextLine:
        this.imagePath = 'assets/img/Success.png';
        this.altText = 'success';
        this.classList = "sysque-alert-content success msg-multi";
        break;
      case AlertType.ErrorNextLine:
        this.imagePath = 'assets/img/Error.png';
        this.altText = 'error';
        this.classList = "sysque-alert-content error msg-multi";
        break;
      case AlertType.WarningNextLine:
        this.imagePath = 'assets/img/warning.png';
        this.altText = 'warning';
        this.classList = "sysque-alert-content warning msg-multi";
        break;
      case AlertType.InfoNextLine:
        this.imagePath = 'assets/img/Information.png';
        this.altText = 'info';
        this.classList = "sysque-alert-content info msg-multi";
        break;
    }
    return this.classList;
  }
}
