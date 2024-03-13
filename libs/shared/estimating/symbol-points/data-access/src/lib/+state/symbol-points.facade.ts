import { Injectable, signal } from '@angular/core';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Store } from '@ngrx/store';
import { switchMap } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as symbolPointsActions from './symbol-points.actions';
import * as fromSymbolPoints from './symbol-points.reducer';
import { symbolPointsQuery } from './symbol-points.selectors';

@Injectable()
export class SymbolPointsFacade {
  allSymbolPoints$ = this.store.select(symbolPointsQuery.getSymbolPoints);
  loadSymbolPointsStatus$ = this.store.select(symbolPointsQuery.getSymbolPointsLoaded);
  selectedSymbolPoints$ = this.stateService.enableCustomSymbolPointsFeature$.pipe(
    switchMap((enableCustomSymbolPointsFF) => {
      return enableCustomSymbolPointsFF
        ? this.store.select(symbolPointsQuery.getCompanyAllSelectedSymbolPoints)
        : this.store.select(symbolPointsQuery.getSelectedSymbolPoints);
    })
  );
  selectedSymbolPointIds$ = this.stateService.enableCustomSymbolPointsFeature$.pipe(
    switchMap((enableCustomSymbolPointsFF) => {
      return enableCustomSymbolPointsFF
        ? this.store.select(symbolPointsQuery.getCompanyAllSelectedSymbolPointIds)
        : this.store.select(symbolPointsQuery.getSelectedSymbolPointIds);
    })
  );

  selectedCompanySymbolPointIds$ = this.store.select(symbolPointsQuery.getCompanySelectedSymbolPointIds);
  selectedCompanyDefaultSymbolPointIds$ = this.store.select(symbolPointsQuery.getCompanySelectedDefaultSymbolPointIds);

  LoadSelectedSymbolPointIds$ = this.store.select(symbolPointsQuery.getSelectedSymbolPointIdsStatus);

  updatedSymbolPointIds$ = this.store.select(symbolPointsQuery.updatedSymbolPointIds);
  LoadUpdatedSymbolPointIdsStatus$ = this.store.select(symbolPointsQuery.updatedSymbolPointIdsStatus);

  activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

  constructor(private stateService: StateService, private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  public loadSymbolPoints() {
    this.store.dispatch(symbolPointsActions.loadSymbolPoints());
  }

  public loadSelectedSymbolPointIds() {
    this.store.dispatch(symbolPointsActions.loadSelectedSymbolPointIds());
  }

  public saveSelectedSymbolPointIds(data: string[]) {
    this.store.dispatch(symbolPointsActions.loadUpdatedSymbolPointIds({ payload: data }));
  }

  public loadCompanySelectedSymbolPointIds() {
    this.store.dispatch(symbolPointsActions.loadCompanySelectedSymbolPointIds());
  }

  public saveCompanySelectedSymbolPointIds(selectedSymbolPointIds: string[], areDefaultSymbolPointIds: boolean) {
    this.store.dispatch(
      symbolPointsActions.saveCompanySelectedSymbolPointIds({
        chosenSymbolPointIds: selectedSymbolPointIds,
        areDefaultSymbolPointIds: areDefaultSymbolPointIds,
      })
    );
  }

  public createCompanySymbolPoint(name: string, svgSymbolContent: string) {
    this.store.dispatch(symbolPointsActions.createCustomCompanySymbolPoint({ name, svgSymbolContent }));
  }
}
