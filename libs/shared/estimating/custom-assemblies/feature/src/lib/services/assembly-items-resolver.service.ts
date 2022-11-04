import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { filter, mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssemblyItemsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade) {}

  resolve() {
    this.assembliesFacade.selectedAssembly$
      .pipe(
        filter((selectedAssembly) => Boolean(selectedAssembly)),
        take(1)
      )
      .subscribe((selectedAssembly) => {
        this.assembliesFacade.loadAssemblyItems(selectedAssembly.id);
      });

    const success$ = this.actions$.pipe(ofType(AssembliesActions.loadAssemblyItemsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(AssembliesActions.loadAssemblyItemsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
