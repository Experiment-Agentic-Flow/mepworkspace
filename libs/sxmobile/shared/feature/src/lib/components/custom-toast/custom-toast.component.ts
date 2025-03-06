import { Component, Input } from '@angular/core';
import { CustomToastConfig, CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-custom-toast',
  templateUrl: './custom-toast.component.html',
  styleUrls: ['./custom-toast.component.scss'],
})
export class CustomToastComponent {
  @Input() config!: CustomToastConfig;
  isVisible = false;

  iconsPathMap = {
    [CustomToastTypesEnum.CustomError]: '/assets/icons/icon-error.svg',
    [CustomToastTypesEnum.CustomSuccess]: '/assets/icons/icon-success.svg',
    [CustomToastTypesEnum.CustomWarning]: '/assets/icons/icon-warning.svg',
  };

  hideToast() {
    this.isVisible = false;
  }

  showToast(config: CustomToastConfig) {
    this.config = config;
    this.isVisible = true;
  }

  handleAction() {
    if (this.config.actionButton?.callback) {
      this.config.actionButton.callback();
    }
  }

  handleClose() {
    this.hideToast();

    if (this.config.closeActionCallback) {
      this.config.closeActionCallback();
    }
  }
}
