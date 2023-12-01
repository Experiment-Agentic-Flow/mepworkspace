import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import { selectCurateSearchResult, selectLastCurateSearchQuery, selectHideGetMoreCurateSearchResult } from '../../+state/tool-belt.selector';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../../+state/toolbelt.actions';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { ResultInformation } from '../../models/result-information';
import { MenuItem } from '../../models/tool-item-group';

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

  dataSource = [{
          text: 'Add to System',
          selectable: true,
         
        },
        { 
        text: 'Sizes', 
        selectable: true, 
        items: [
          { text: '0.5x0.5', selectable: false, },
          { text: '1.25x1.25' ,selectable: false, },
          { text: '2.25x1.25' ,selectable: false, },
          { text: '3.25x1.25' ,selectable: false, },
          { text: '3.25x1.25' ,selectable: false, },
          { text: '5.25x1.25' ,selectable: false, },
          { text: '6.25x1.25' ,selectable: false, },
          { text: '7.25x1.25' ,selectable: false, },
          { text: '8.25x1.25' ,selectable: false, },
          { text: '9.25x1.25' ,selectable: false, },
          { text: '0.25x1.25' ,selectable: false, },
        
        ]},
        ];
      
  constructor(private store:Store){
      }
  ngOnInit(): void {
    this.resultInformation$ = this.store.select(selectCurateSearchResult);
    this.resultInformationSub$ = this.resultInformation$.subscribe((data)=>this.resultInformation = data);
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
  handleContextMenuItem(item: string) {
    console.log(item);
  }
  itemClick(e:any){
    console.log(e);
    
  }
}
