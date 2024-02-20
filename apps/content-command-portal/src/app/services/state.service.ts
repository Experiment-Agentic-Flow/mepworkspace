import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  public isAuthenticated$: Observable<boolean>;

  private readonly subjectIsAuthenticated = new BehaviorSubject<boolean>(false);

  constructor()
  {
    this.isAuthenticated$ = this.subjectIsAuthenticated.asObservable();
  }

  public get isAuthenticated(): boolean {
    return this.subjectIsAuthenticated.getValue();
  }

  public setIsAuthenticated(isAuthenticated: boolean) {
    this.subjectIsAuthenticated.next(isAuthenticated);
  }
}
