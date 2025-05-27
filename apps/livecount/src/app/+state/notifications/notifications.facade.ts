import { Injectable, signal } from '@angular/core';

@Injectable()
export class NotificationsFacade {
  disconnected = signal(false);
}
