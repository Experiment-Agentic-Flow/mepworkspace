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
  resultInformation : ResultInformation[] = [];
  resultInformationSub$ : Subscription;
  lastCurateSearchQuery: CurateSearchVm;
  dataSourceMap:Map<number, any>= new Map<number, any>();
  dataSource = [{
          text: 'Add to System',
         
        },
        { 
        text: 'Sizes', 
        items: [
          { text: '0.5x0.5', },
          { text: '1.25x1.25' , },
          { text: '2.25x1.25' , },
          { text: '3.25x1.25' , },
          { text: '3.25x1.25' , },
          { text: '5.25x1.25' , },
          { text: '6.25x1.25' , },
          { text: '7.25x1.25' , },
          { text: '8.25x1.25' , },
          { text: '9.25x1.25' , },
          { text: '0.25x1.25' , },
        
        ]},
        ];
      
  constructor(private store:Store){}

  ngOnInit(): void {
    this.resultInformation$ = this.store.select(selectCurateSearchResult);
    this.resultInformationSub$ = this.resultInformation$.subscribe((data)=>{
      this.resultInformation = data??[];
      // this.resultInformation.forEach((item)=>{
      //   this.dataSourceMap.set(item.FittingId,this.getDataSource(item));
      // })
    });
    this.store.select(selectLastCurateSearchQuery).subscribe((data) =>this.lastCurateSearchQuery = data);
  }
  ngOnDestroy(): void {
    this.resultInformationSub$.unsubscribe();
  }

  getNext(){
    this.store.dispatch(searchForCurateSearchAction({ query: this.lastCurateSearchQuery, resetIndex:false }));
    this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
  }

  itemClick(e:any){
    console.log(e.itemData.text);
  }

  
//  getDataSource(item: ResultInformation){
//   let sizes: any[] = [] ;
//   item.sizes.forEach(i=>{
//     sizes.push({"text":i});
//   })
//   const dataSource = [{
//       text: 'Add to System',
//        },
//   { 
//   text: 'Sizes', 
//   items: sizes
//   }  
//   ];
//   console.dir(JSON.stringify(dataSource));
  
//   return dataSource;
//  }

}