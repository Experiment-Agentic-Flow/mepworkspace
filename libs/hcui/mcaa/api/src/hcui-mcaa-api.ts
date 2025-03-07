import { Signal } from '@angular/core';

export abstract class HcuiMcaaApi {
  abstract mcaaAuthDetails: Signal<any>;
}
