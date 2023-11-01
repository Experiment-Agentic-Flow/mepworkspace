import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { EstimateComponent } from '../estimate.component';

@Injectable({providedIn: 'root'})
export class EstimateCanDeactivateGuard  {
    canDeactivate(component: EstimateComponent, route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

        //let url: string = state.url;
        //console.log('canDeactivate', url, component.viewHasBeenEdited);

        return component.canDeactivate();
    }
}