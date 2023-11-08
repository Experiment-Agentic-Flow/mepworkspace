import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScopeService {
  private _scope: string;
  public get scope() {
    return this._scope;
  }
  constructor() {}

  setScope(scope) {
    this._scope = scope;
  }
}
