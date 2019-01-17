import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { of } from "rxjs";
import { Injectable } from "@angular/core";


@Injectable()
export class EstimatesResolverService implements Resolve<boolean> {
  

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    return of(true);
  }

}
