import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/persist';

@Injectable()
export class EstimatesGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade) { }

    canActivate(): boolean {
        let validEstimate = false
        if (this.estimatesFacade) {
            this.estimatesFacade.selectedEstimates$.subscribe(data => {
               validEstimate = data !== undefined;
            })
        }
        return validEstimate;
    }
}