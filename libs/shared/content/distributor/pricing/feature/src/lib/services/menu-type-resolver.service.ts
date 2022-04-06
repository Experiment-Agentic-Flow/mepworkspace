import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Injectable({ providedIn: 'root' })
export class MenuTypeResolverService implements Resolve<string> {
  constructor(private stateService: StateService) {}

  resolve(): string | Observable<string> | Promise<string> {
    return this.stateService.menuType;
  }
}
