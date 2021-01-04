import { take } from 'rxjs/operators';
import { Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root'
})
export class UserResolverService implements Resolve<string> {
  resolve(): string | Observable<string> {
    return this.estimateStateService.userName$.pipe(take(1));
  }

  constructor(private estimateStateService: StateService) { }
}
