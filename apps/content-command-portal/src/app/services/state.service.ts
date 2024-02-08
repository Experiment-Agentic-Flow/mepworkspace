import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StateService {

  constructor()
  {
    this.isAuthenticated$ = this.subjectIsAuthenticated.asObservable();
  }

  public get isAuthenticated(): boolean {
    return this.subjectIsAuthenticated.getValue();

  }
}
