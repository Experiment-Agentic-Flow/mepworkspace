import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/persist';

@Injectable({
    providedIn: 'root'
  })
  
export class EstimatesGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {

        let validEstimate = false
        if (this.estimatesFacade) {
            this.estimatesFacade.selectedEstimates$.subscribe(data => {
               validEstimate = data !== undefined;
            })
        }
        return validEstimate;
    }
}