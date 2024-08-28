import { Injectable, signal } from '@angular/core';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Store } from '@ngrx/store';
import * as symbolPointsActions from './symbol-points.actions';
import * as fromSymbolPoints from './symbol-points.reducer';
import { symbolPointsQuery } from './symbol-points.selectors';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointsFacade {
  allSymbolPoints$ = this.store.select(symbolPointsQuery.getAllSymbolPoints);
  allSelectedSymbolPoints$ = this.store.select(symbolPointsQuery.getAllSelectedSymbolPoints);
  allSelectedSymbolPointIds$ = this.store.select(symbolPointsQuery.getAllSelectedSymbolPointIds);

  selectedCompanySymbolPointIds$ = this.store.select(symbolPointsQuery.getSelectedCompanySymbolPointIds);
  selectedDefaultSymbolPointIds$ = this.store.select(symbolPointsQuery.getSelectedDefaultSymbolPointIds);

  activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

  constructor(private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  toggleCompanySelectedSymbolPoint(symbolPointId: string, selected: boolean) {
    this.store.dispatch(symbolPointsActions.toggleCompanySelectedSymbolPoint({ symbolPointId, selected }));
  }

  createCompanySymbolPoint(name: string, svgSymbolContent: string) {
    this.store.dispatch(symbolPointsActions.createCustomCompanySymbolPoint({ name, svgSymbolContent }));
  }

  deleteCompanySymbolPoints(symbolPointIds: string[]) {
    this.store.dispatch(symbolPointsActions.deleteCompanySymbolPoints({ symbolPointIds }));
  }
}
