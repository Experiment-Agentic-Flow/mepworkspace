import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  messageOptions ={
    message: '',
    type: '',
    displayTime: 2000,
    wrapperAttr: {id: ''},
    width: 'auto'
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
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    console.log(msg);
  }

  error(msg: string, id: string = 'toastInfo', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'error';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    console.error(msg);
  }

  success(msg: string, id: string = 'toastSuccess', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'success';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    console.log(msg);
  }

  warning(msg: string, id: string = 'toastWarning', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'warning';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    console.warn(msg);
  }

  custom(msg: string, id: string = 'toastCustom', duration: number = 2000) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'custom';
    this.messageOptions.wrapperAttr.id = id;
    this.messageOptions.displayTime = duration;
    console.warn(msg);
  }
}
