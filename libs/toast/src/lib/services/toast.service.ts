import { Injectable } from '@angular/core';
import notify from 'devextreme/ui/notify';


@Injectable({
  providedIn: 'root'
})
export class ToastService {

  constructor() { }

  info(msg: string) {
    notify(msg, 'info', 600);
    console.log(msg);
   }

   error(msg: string) {
    notify(msg, 'error', 600);
     console.error(msg);
   }

 success(msg: string) {
    notify(msg, 'success', 600);
     console.log(msg);
   }

   warning(msg: string) {
    notify(msg, 'warning', 600);
     console.warn(msg);
   }

   custom(msg: string) {
    notify(msg, 'custom', 600);
     console.warn(msg);
   }
}
