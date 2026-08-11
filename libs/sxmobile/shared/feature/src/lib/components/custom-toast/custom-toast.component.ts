import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CustomToastConfig, CustomToastTypesEnum } from '@hcworkspace/sxmobile/shared/model';

@Component({
  selector: 'mep-custom-toast',
  templateUrl: './custom-toast.component.html',
  styleUrls: ['./custom-toast.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomToastComponent {
  @Input() config!: CustomToastConfig;
  isVisible = false;
  defaultToastPosition = { my: 'bottom center', at: 'bottom center', of: window, offset: '0 -80' } as any;
  CustomToastTypes = CustomToastTypesEnum;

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
