
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {

  loadedSubscription: Subscription;
  constructor(private estimateService: EstimatesFacade) {

    //so we don't overwrite
      this.loadedSubscription = this.estimateService.loaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (!loaded) {
        this.estimateService.loadAll();
      }
    });
  }

  ngOnInit() {
  }

  ngOnDestroy(): void {
    this.loadedSubscription.unsubscribe();
  }
}
