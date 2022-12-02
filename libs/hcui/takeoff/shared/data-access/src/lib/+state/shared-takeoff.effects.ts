import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';


@Injectable()
export class SharedTakeoffEffects {

  
  constructor(private actions$: Actions, private store: Store<any>) {

  }
}
