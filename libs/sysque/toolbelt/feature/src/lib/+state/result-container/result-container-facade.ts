import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable } from 'rxjs';
import { ResultInformation } from '../../models/result-information';
import { Inject, Injectable } from '@angular/core';
import {
  ADD_FITTING_TAB_FACADE_TOKEN,
  IAddFittingTabFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { IResultContainerFacade } from '../../../../../data-access/src/lib/domain/facades-models/result-container-facade-interface';
import { selectCurateSearchResult, selectLastCurateSearchQuery } from '../curate-search/curate-search-selector';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { selectTreeViewResultInformation } from '../fitting-tree-view/fitting-tree-view-selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';

@Injectable({ providedIn: 'root' })
export class ResultContainerFacade implements IResultContainerFacade {
  result$: Observable<ResultInformation[]>;
  notifySelectorChange$: BehaviorSubject<string> = new BehaviorSubject<string>('curateSearch');

  constructor(
    private store: Store,
    @Inject(ADD_FITTING_TAB_FACADE_TOKEN) private addFittingTabFacade: IAddFittingTabFacade,
    private localStorageService: LocalStorageService
  ) {
    this.addFittingTabFacade.notifySelectorChange.subscribe((data) => {
      if (data.toLowerCase() === 'treeview') {
        this.result$ = this.selectTreeVewResult();
      }
      if (data.toLowerCase() === 'curatesearch') {
        this.result$ = this.selectCurateSearchResult();
      }
      this.notifySelectorChange$.next(data);
    });
  }

  selectTreeVewResult(): Observable<ResultInformation[]> {
    return this.store.select(selectTreeViewResultInformation);
  }
  getNext(lastCurateSearchQuery: CurateSearchVm, count: number) {
    this.store.dispatch(searchForCurateSearchAction({ query: lastCurateSearchQuery, resetIndex: false, count: count }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
  }

  selectLastCurateSearchQuery(): Observable<CurateSearchVm> {
    return this.store.select(selectLastCurateSearchQuery);
  }

  selectCurateSearchResult(): Observable<ResultInformation[]> {
    return this.store.select(selectCurateSearchResult);
  }

  getLocalStorageUpdate(): Observable<string> {
    return this.localStorageService.localStorageUpdate$;
  }

  getLocalStorageItem(key:string):string{
    return this.localStorageService.getStorage(key);
  }

}
