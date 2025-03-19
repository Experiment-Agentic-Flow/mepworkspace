import { Injectable } from '@angular/core';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import notify from 'devextreme/ui/notify';

export const devextremeUi = {
  notify,
};

/**
 * @deprecated Use MepToastService from @hcworkspace/shared/user-interface/mep-toast/util instead.
 */
@Injectable({
  providedIn: 'root',
})
export class ToastService {
  constructor(private logger: Logger) {}

  messageOptions = {
    message: '',
    type: '',
    displayTime: 2000,
    wrapperAttr: { id: '' },
    messageArray: null,
    width: 'auto',
  };

  // Create a multi-line toast message using an array of strings
  multiLineToastTemplate = (): HTMLDivElement => {
    const msgDiv = document.createElement('div');
    this.messageOptions.messageArray.forEach((msgLine, i) => {
      if (i > 0) {
        msgDiv.appendChild(document.createElement('br'));
      }
      const msgSpan = document.createElement('span');
      msgSpan.innerHTML = msgLine;
      msgDiv.appendChild(msgSpan);
    });
    return msgDiv;
  };

  createToast(msg: string, type: string) {
    switch (type) {
      case 'info':
        this.info(msg);
        break;
      case 'error':
        this.error(msg);
        break;
      case 'success':
        this.success(msg);
        break;
      case 'warning':
        this.warning(msg);
        break;
      case 'custom':
        this.custom(msg);
        break;
      default:
        this.info(msg);
        break;
    }
  }

  info(msg: string, id: string = 'toastInfo', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'info';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    devextremeUi.notify(this.messageOptions);
    this.logger.log(msg);
  }

  error(msg: string, id: string = 'toastError', duration: number = 2000, msgArray: string[] = null) {
    if (!!msgArray) {
      this.messageOptions.message = '';
      this.messageOptions.messageArray = msgArray;
      this.messageOptions['contentTemplate'] = this.multiLineToastTemplate;
    } else {
      this.messageOptions.message = msg;
    }
    this.messageOptions.type = 'error';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    devextremeUi.notify(this.messageOptions);
    this.logger.error(msg);
    //If the message array was used, set the messageArray and contentTemplate to null after display the toaster
    //Otherwise they will be used for other toast messages that appear
    if (!!msgArray) {
      this.messageOptions.messageArray = null;
      this.messageOptions['contentTemplate'] = null;
    }
  }

  success(msg: string, id: string = 'toastSuccess', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'success';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    devextremeUi.notify(this.messageOptions);
    this.logger.log(msg);
  }

  warning(msg: string, id: string = 'toastWarning', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'warning';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    devextremeUi.notify(this.messageOptions);
    this.logger.warn(msg);
  }

  custom(msg: string, id: string = 'toastCustom', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'custom';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    devextremeUi.notify(this.messageOptions);
    this.logger.warn(msg);
  }
}
