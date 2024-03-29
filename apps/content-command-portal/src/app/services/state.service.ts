import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StateService {
  public isAuthenticated$: Observable<boolean>;
  public isValidUser$: Observable<boolean>;

  private readonly isValidUserBehaviorSubject = new BehaviorSubject<boolean>(false);
  private readonly subjectIsAuthenticated = new BehaviorSubject<boolean>(false);
  private readonly accessTokenBehaviorSubject = new BehaviorSubject<string>(null);
  private readonly idTokenBehaviorSubject = new BehaviorSubject<string>(null);
  constructor()
  {
    this.isAuthenticated$ = this.subjectIsAuthenticated.asObservable();
  }

  public get isAuthenticated(): boolean {
    return this.subjectIsAuthenticated.getValue();
  }

  public get isValidUser(): boolean {
    return this.isValidUserBehaviorSubject.getValue();
  }

  public setIsAuthenticated(isAuthenticated: boolean) {
    this.subjectIsAuthenticated.next(isAuthenticated);
  }

  public setIsValidUser(isValidUser: boolean) {
    this.isValidUserBehaviorSubject.next(isValidUser);
  }

  // emits a new value to the accessTokenBehaviorSubject!
  public setAccessToken(accessToken: string) {
    this.accessTokenBehaviorSubject.next(accessToken);
  }

  public getAccessToken(): string {
    return this.accessTokenBehaviorSubject.getValue();
  }

  // emits a new value to the idTokenBehaviorSubject!
  public setIdToken(idToken: string) {
    this.idTokenBehaviorSubject.next(idToken);
  }

  public getIdToken(): string {
    return this.idTokenBehaviorSubject.getValue();
  }
}
