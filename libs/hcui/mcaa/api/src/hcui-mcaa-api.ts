import { Signal } from '@angular/core';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/models';

export abstract class HcuiMcaaApi {
  abstract mcaaAuthDetails: Signal<McaaAuthDetails>;  
}
