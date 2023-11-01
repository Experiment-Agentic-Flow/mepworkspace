import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class MenuTypeResolverService  {
  constructor(private stateService: StateService) {}

  resolve(): string | Observable<string> | Promise<string> {
    return this.stateService.menuType;
  }
}
