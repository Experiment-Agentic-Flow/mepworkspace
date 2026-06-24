import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AccessManagerService {
  isAppForbiddenAccess$ = new BehaviorSubject<boolean | null>(null);

  setAppForbiddenAccess(isForbidden: boolean): void {
    this.isAppForbiddenAccess$.next(isForbidden);
  }
}
