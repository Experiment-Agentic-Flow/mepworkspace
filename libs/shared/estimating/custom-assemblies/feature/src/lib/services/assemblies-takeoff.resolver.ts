import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { combineLatest, Observable } from 'rxjs';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
//this resolver is used on estimate-takeoff and graphical-takeoff 
//it try to get root folders for of Custom Assemblies. 
//This is need when the application will not reach in LoginOrchestrationEffects (user refresh the page or duplicate the tab)    
//This resolver should not block the navigation to estimate-takeoff or graphical-takeoff 
export class AssembliesTakeoffResolver implements Resolve<boolean> {
  constructor(private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<boolean> {
    const resolveRootFolders$ = combineLatest([
      this.state.isAssembliesTakeoffEnabled$,
      this.assembliesFacade.isRootFoldersLoaded$,
    ]).pipe(
      map(([isAssembliesTakeoffEnabled, rootFoldersLoaded]) => {
        if (isAssembliesTakeoffEnabled && !rootFoldersLoaded) {
          this.assembliesFacade.getRootFolders();
        }

        return true;
      })
    );

    return resolveRootFolders$;
  }
}
