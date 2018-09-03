
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription } from 'rxjs';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  loadedSubscription: Subscription;
  constructor(private estimateService: EstimatesFacade) {

  }

  ngOnInit() {
    //so we don't overwrite
    this.loadedSubscription = this.estimatesLoaded$.subscribe(x=>{
      console.log("this.estimatesLoaded$:" +x ) 
    });

    // if (!this.estimatesLoaded$) {
    //   this.estimateService.loadAll();
    // }
  }
  ngOnDestroy(): void {
    this.loadedSubscription.unsubscribe(); 
  }
}
