
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription, Observable } from 'rxjs';
import { AppState } from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Store } from '@ngrx/store';
@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  popupVisible = false;
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  loadedSubscription: Subscription;
  authState: Observable<fromActionReducer.AppState>;
  constructor(private estimateService: EstimatesFacade, private store: Store<fromActionReducer.AppState>) {

  }

  ngOnInit() {
    //so we don't overwrite
    this.loadedSubscription = this.estimatesLoaded$.subscribe(loaded=>{
      console.log("this.estimatesLoaded$:" + loaded ) 
    });
  }
  ngOnDestroy(): void {
    this.loadedSubscription.unsubscribe(); 
  }

  selectEstimate(e) {
  }
}
