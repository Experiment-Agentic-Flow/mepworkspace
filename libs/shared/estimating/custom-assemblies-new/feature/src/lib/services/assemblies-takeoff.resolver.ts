import { Injectable } from '@angular/core';

import { combineLatest, merge, Observable, of } from 'rxjs';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { map, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
//this resolver is used on estimate-takeoff and graphical-takeoff
//it try to get root lists for of Custom Assemblies.
//This is need when the application will not reach in LoginOrchestrationEffects (user refresh the page or duplicate the tab)
//This resolver should not block the navigation to estimate-takeoff or graphical-takeoff
export class AssembliesTakeoffResolver  {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<boolean> {
    return of(true);
  }
}
