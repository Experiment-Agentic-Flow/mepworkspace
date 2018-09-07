
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription, Observable } from 'rxjs';
import { AppState } from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Store } from '@ngrx/store';
import * as fromStoreReducer from '../../+state/estimates.reducer';
import { Estimate } from '../../+state/estimates.reducer';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  //estSel: string;
  popupVisible = false;
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimates$ = this.estimateService.selectedEstimates$;
  loadedSubscription: Subscription;
  selectedSubscription: Subscription;
  authState: Observable<fromActionReducer.AppState>;
  estimateState: Observable<fromActionReducer.AppState>;
  selectedEstimate: Estimate;
  selectedIndex: number;
 
  constructor(private estimateService: EstimatesFacade, private store: Store<fromActionReducer.AppState>,
    private storeEstimate: Store<fromStoreReducer.EstimatesState>) {
      
  }

  ngOnInit() {
    this.estimateState = this.store.select('estimates');
    //so we don't overwrite or loaded estimates
    this.loadedSubscription = this.estimatesLoaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
    });

    // this.selectedEstimates$.subscribe(latestEst=>{
    //   if (latestEst){
    //    this.estSel = latestEst.name
    //   }
    // });
  }
 
  selectEstimate(e) {
   
    //to do: add to usersettings in Mongo to keep active Estimate tracked
    //this.selectedEstimate = this.estimatesLoaded$[e.itemIndex];

    this.selectedSubscription = this.estimates$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {
        this.selectedEstimate = loaded[e.itemIndex];
        this.selectedIndex = e.itemIndex;
        // dispatch action via facade to set the estimate selectedId
        this.estimateService.selectEstimate(this.selectedEstimate.id);
        //this.estSel = this.selectedEstimate.name;
      }
    });

    this.popupVisible = true;
  }


  deleteEstimate() {

  }

  ngOnDestroy(): void {
    if (this.loadedSubscription) {
    this.loadedSubscription.unsubscribe();
    }
    if (this.selectedSubscription) {
    this.selectedSubscription.unsubscribe();
    }
  }

}
