import { Injectable } from '@angular/core';
import notify from 'devextreme/ui/notify';


@Injectable({
  providedIn: 'root'
})
export class ToastService {

  messageOptions ={
    message: '',
    type: '',
    displayTime: 2000,
    elementAttr: {id: ''}
}
  constructor() { }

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
    this.messageOptions.elementAttr.id = id;
    this.messageOptions.displayTime = duration;
    notify(this.messageOptions);
    console.log(msg);
  }

  error(msg: string, id: string = 'toastInfo', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'error';
    this.messageOptions.elementAttr.id = id;
    this.messageOptions.displayTime = duration;
    notify(this.messageOptions);
    console.error(msg);
  }

  success(msg: string, id: string = 'toastSuccess', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'success';
    this.messageOptions.elementAttr.id = id;
    this.messageOptions.displayTime = duration;
    notify(this.messageOptions);
    console.log(msg);
  }

  warning(msg: string, id: string = 'toastWarning', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'warning';
    this.messageOptions.elementAttr.id = id;
    this.messageOptions.displayTime = duration;
    notify(this.messageOptions);
    console.warn(msg);
  }

  custom(msg: string, id: string = 'toastCustom', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'custom';
    this.messageOptions.elementAttr.id = id;
    this.messageOptions.displayTime = duration;
    notify(this.messageOptions);
    console.warn(msg);
  }
}
