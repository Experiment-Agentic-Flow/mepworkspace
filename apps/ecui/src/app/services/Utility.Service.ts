import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UtilityService {
  private signout: BehaviorSubject<boolean> = new BehaviorSubject(undefined);
  signOut$ = this.signout.asObservable();

  setSignOut(isSignOut: boolean) {
    this.signout.next(isSignOut);
  }
  constructor() { }

}
