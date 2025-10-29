import { Injectable, signal } from '@angular/core';

@Injectable()
export class LiveCountMessageFacade {
  readonly disconnected = signal(false);
}
