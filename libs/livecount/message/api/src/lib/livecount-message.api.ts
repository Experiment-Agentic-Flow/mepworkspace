import { Signal } from '@angular/core';

export abstract class LiveCountMessageApi {
  abstract disconnected: Signal<boolean>;
}
