import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { take, map } from 'rxjs/operators';

@Injectable()
export class EstimatesGuard implements CanActivate {

    constructor(private estimatesFacade: EstimatesFacade) { }

    canActivate(): Observable<boolean> {
        return  this.estimatesFacade.selectedEstimates$.pipe(take(1), map((data) => {
           return data !== undefined;
        }));
    }
}