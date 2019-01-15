import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot, ActivatedRoute } from '@angular/router';
import { of, race, merge, throwError } from 'rxjs';
import { DrawingsFacade, DrawingsActionTypes } from '@hcworkspace/drawings';
import { Actions } from '@ngrx/effects';
import { mapTo, switchMapTo, tap, filter, switchMap } from 'rxjs/operators';

@Injectable()
export class DrawingsResolverService implements Resolve<boolean> {

  constructor(private drawingsFacade: DrawingsFacade, private actions$: Actions, private router: Router) {

  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

    if (route.fragment !== "_") {
      this.drawingsFacade.loadAll();
      return of(true);
    }
    const success$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoaded).pipe(
      tap(value => console.log('action: ' + JSON.stringify(value))),
      switchMapTo(
        this.drawingsFacade.loaded$),
      tap(value => console.log('value:  ' + value)),
      filter(loaded => loaded === true),
      tap(value => console.log('after:  ' + value)),
      switchMap((value) => {
        if (value) return this.drawingsFacade.allDrawings$
      }),
      tap(drawings => {
        console.log('Drawings available');
        if (drawings.length > 0) {
          this.router.navigate(['takeoff']);
        }
      }));

    

    // const success$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoaded).pipe(
    //   tap(value => console.log('action: ' + JSON.stringify(value))),
    //   switchMapTo(
      
    //   this.drawingsFacade.loaded$.pipe(
    //     tap(value=> console.log('value:  ' + value)),
    //     filter(loaded => loaded === true),
    //     tap(value=> console.log('after:  ' + value)),
    //     switchMapTo(
    //       this.drawingsFacade.allDrawings$.pipe(
    //         tap(drawings => {
    //           console.log('Drawings loaded');
    //           if (drawings.length > 0) {
    //             this.router.navigate(['takeoff']);
    //           }

    //         }))), mapTo(true))));

    const error$ = this.actions$.ofType(DrawingsActionTypes.DrawingsLoadError).pipe(tap(() => {
      console.log('error in resolver')
    }), switchMap((error)=>throwError(error))).take(1);
     // empty observable will cancel navigation
    
    console.log('setting up subscription');
    //return of(1).pipe(tap(() => this.drawingsFacade.loadAll()), switchMapTo(race(error$, success$))).pipe(take(1));

    return merge(
      race(success$.map(()=>true), error$),
      of(true).pipe(
        tap(() => this.drawingsFacade.loadAll()),
        filter(() => false)))
      .take(1);

  }
  
}
