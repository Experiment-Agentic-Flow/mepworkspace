import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScopeService {
  private _scope: string;
  public get scope() {
    return this._scope;
  }
  constructor() {}

  setScope(scope) {
    if (!scope) {
      throw new Error('Feature level scope was not provided. Check the ContentListOptions scope property is set');
    }
    this._scope = scope;
  }
}
