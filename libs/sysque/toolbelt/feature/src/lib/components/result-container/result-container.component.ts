import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectCurateSearchResult, selectLastCurateSearchQuery, selectHideGetMoreCurateSearchResult } from '../../+state/tool-belt.selector';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../../+state/toolbelt.actions';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';

@Component({
  selector: 'hcworkspace-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit, OnDestroy {
  resultInformation$ : Observable<ResultInformation[]>;
  resultInformation : ResultInformation[];
  resultInformationSub$ : Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  hideGetMoreCurateSearchResult$:Observable<boolean>;
  hideGetMoreCurateSearchResultSub$:Subscription;
  hideGetMoreCurateSearchResult:boolean;
  documentsCount:number =0;
  constructor(private store:Store){
      }
  ngOnInit(): void {
    this.resultInformation$ = this.store.select(selectCurateSearchResult);
    this.resultInformationSub$ = this.resultInformation$.subscribe((data)=>this.resultInformation = data);
    this.resultInformation$.subscribe((data)=>this.documentsCount = data.length);
    this.store.select(selectLastCurateSearchQuery).subscribe((data) =>this.lastCurateSearchQuery = data);
    this.hideGetMoreCurateSearchResultSub$ =this.store.select(selectHideGetMoreCurateSearchResult).subscribe((data) => {this.hideGetMoreCurateSearchResult = data})
  }
  ngOnDestroy(): void {
    this.hideGetMoreCurateSearchResultSub$.unsubscribe();
    this.resultInformationSub$.unsubscribe();
  }

  getNext(){
    this.store.dispatch(searchForCurateSearchAction({ query: this.lastCurateSearchQuery, resetIndex:false }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
  }
}
