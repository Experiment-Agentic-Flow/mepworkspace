import { Injectable, signal } from '@angular/core';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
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

  async toggleCompanySelectedSymbolPoint(symbolPointId: string, selected: boolean) {
    const symbolPoints = await firstValueFrom(this.allSymbolPoints$);
    const symbolPoint = symbolPoints.find((sp) => sp.id === symbolPointId);
    if (!symbolPoint) {
      return;
    }

    const isDefault = symbolPoint.isDefault;

    const selectedIds = isDefault
      ? await firstValueFrom(this.selectedDefaultSymbolPointIds$)
      : await firstValueFrom(this.selectedCompanySymbolPointIds$);
    const newSelectedIds = selected
      ? [...selectedIds, symbolPointId]
      : selectedIds.filter((id) => id !== symbolPointId);

    this.store.dispatch(
      symbolPointsActions.saveCompanySelectedSymbolPointIds({
        chosenSymbolPointIds: newSelectedIds,
        areDefaultSymbolPointIds: isDefault,
      })
    );
  }

  createCompanySymbolPoint(name: string, svgSymbolContent: string) {
    this.store.dispatch(symbolPointsActions.createCustomCompanySymbolPoint({ name, svgSymbolContent }));
  }
}
