import { PicklistsFacade } from '@hcworkspace/persist';
import { Injectable, OnDestroy } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot } from '@angular/router';
import { SystemSetupViewModel, ItemService } from '@hcworkspace/persist';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SystemsetupestimateResolveService implements Resolve<any>, OnDestroy {
  alive = true;

  constructor(private picklistfacade: PicklistsFacade) { }

  resolve(route: ActivatedRouteSnapshot) {

   this.picklistfacade.loadAll();
  //  this.picklistfacade.loadedSystemEstimate$.pipe(takeWhile(() => this.alive), withLatestFrom(this.picklistfacade.allSystemsForEstimate$))
  //  .subscribe(([loaded, allSystemsForEstimate]) => {
  //    if (loaded) {
  //      return allSystemsForEstimate;
  //    }
  //  });

  this.picklistfacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.picklistfacade.allPicklists$))
   .subscribe(([loaded, allSystemsForEstimate]) => {
     if (loaded) {
       return allSystemsForEstimate;
     }
   });
  }

  ngOnDestroy() {
    this.alive = false;
  }

}