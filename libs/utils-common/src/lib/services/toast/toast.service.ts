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

  info(msg: string) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'info';
    this.messageOptions.elementAttr.id = 'toastInfo';
    notify(this.messageOptions);
   // notify(msg, 'info', 600);
    console.log(msg);
  }

  error(msg: string) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'error';
    this.messageOptions.elementAttr.id = 'toastError';
    notify(this.messageOptions);
   // notify(msg, 'error', 600);
    console.error(msg);
  }

  success(msg: string) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'success';
    this.messageOptions.elementAttr.id = 'toastSuccess';
    //notify(msg, 'success', 600);
    notify(this.messageOptions);
    console.log(msg);
  }

  warning(msg: string) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'warning';
    this.messageOptions.elementAttr.id = 'toastWarning';
   // notify(msg, 'warning', 600);
    notify(this.messageOptions);
    console.warn(msg);
  }

  custom(msg: string) {
    this.messageOptions.message = msg;
    this.messageOptions.type = 'custom';
    this.messageOptions.elementAttr.id = 'toastCustom';
  //  notify(msg, 'custom', 600);
    notify(this.messageOptions);
    console.warn(msg);
  }
}
