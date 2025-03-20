import { Injectable } from '@angular/core';
import { SymbolPointsApi } from '@hcworkspace/shared/estimating/symbol-points/api';
import { SymbolPointsFacade } from '../+state/symbol-points.facade';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointsApiService implements SymbolPointsApi {
  readonly activeContext = this.symbolPointsFacade.activeContext;

  constructor(private symbolPointsFacade: SymbolPointsFacade) {}
}
