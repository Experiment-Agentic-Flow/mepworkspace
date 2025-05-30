import { Signal } from '@angular/core';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';
import { Observable } from 'rxjs';

export abstract class HcuiMcaaApi {
  abstract mcaaAuthDetails: Signal<McaaAuthDetails>;
  abstract mcaaAuthDetails$: Observable<McaaAuthDetails>;

  
}
