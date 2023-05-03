import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as FmsconnectActions from './fmsconnect.actions';
import * as fromFmsconnect from './fmsconnect.reducer';
import { fmsconnectQuery } from './fmsconnect.selectors';
import { ExplorerConfig, TokenConfig } from '@hcworkspace/fmsconnect/model';

@Injectable()
export class FmsconnectFacade {
  constructor(protected store: Store<fromFmsconnect.FmsconnectState>) {
  }

  selecteTokenConfig$ = this.store.select(fmsconnectQuery.getTokenConfig);
  selecteExplorerConfig$ = this.store.select(fmsconnectQuery.getExplorerConfig);
  

  setTokenConfig(tokenConfig: TokenConfig) {
    this.store.dispatch(FmsconnectActions.setTokenConfig({ tokenConfig: tokenConfig }));
  }

  setExplorerConfig(explorerConfig: ExplorerConfig) {
    this.store.dispatch(FmsconnectActions.setExplorerConfig({ explorerConfig: explorerConfig }));
  }
}
