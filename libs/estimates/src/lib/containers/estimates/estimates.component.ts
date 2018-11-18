
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/persist';
import { takeWhile, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  alive = true;
  constructor(private estimateService: EstimatesFacade) {

    //so we don't overwrite
    this.estimateService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimateService.allEstimates$))
    .subscribe(([isLoaded, allEstimates]) => {
      if (!isLoaded) {
        this.estimateService.loadAll();
      }
    });
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
