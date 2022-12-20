import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TopazDataAccessStateService extends StateService {

  constructor() {
    super();
  }
}
