import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectLastCurateSearchQuery, selectHideGetMoreCurateSearchResult, selectTreeViewResultInformation } from '../../+state/tool-belt.selector';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../../+state/curate-search/curate-search-actions';
import { selectCurateSearchResult } from '../../+state/curate-search/curate-search-selector';

@Component({
  selector: 'hcworkspace-result-container',
  templateUrl: './result-container.component.html',
  styleUrls: ['./result-container.component.scss'],
})
export class ResultContainerComponent implements OnInit, OnDestroy {
  resultInformation$ : Observable<ResultInformation[]>;
  resultInformation : ResultInformation[] = [];
  resultInformationSub$ : Subscription;
  treeViewResultInformationSub$ : Subscription;
  lastCurateSearchQuery: CurateSearchVm;

  constructor(private store:Store){}

  ngOnInit(): void {
    this.resultInformation$ = this.store.select(selectCurateSearchResult);
    this.resultInformationSub$ = this.resultInformation$.subscribe((data)=>{
      this.resultInformation = data??[];
    });
    this.store.select(selectLastCurateSearchQuery).subscribe((data) =>this.lastCurateSearchQuery = data);
    this.treeViewResultInformationSub$ = this.store.select(selectTreeViewResultInformation).subscribe((data) => {
      this.resultInformation = data??[];
    });
  }
  ngOnDestroy(): void {
    this.resultInformationSub$.unsubscribe();
    this.treeViewResultInformationSub$.unsubscribe();
  }

  getNext(){
    this.store.dispatch(searchForCurateSearchAction({ query: this.lastCurateSearchQuery, resetIndex:false }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
  }

  itemClick(e:any){
    console.log(e.itemData.text);
  }

}