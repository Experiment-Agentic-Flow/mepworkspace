import { take } from 'rxjs/operators';
import { Resolve } from '@angular/router';
import { Injectable } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserResolverService implements Resolve<string> {
  resolve(): string | Observable<string> {
    return this.authFacade.userName$.pipe(take(1));
  }

  constructor(private authFacade: AuthFacade) {}
}
