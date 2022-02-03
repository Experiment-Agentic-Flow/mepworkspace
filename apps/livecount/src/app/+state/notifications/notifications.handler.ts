import { Injectable } from '@angular/core';
import { NotificationMessage } from './models/notification-message';

@Injectable({
  providedIn: 'root',
})
export class NotificationsHandler {
  handle(message: NotificationMessage) {
    console.warn('handler not implemented', message);
  }
}
