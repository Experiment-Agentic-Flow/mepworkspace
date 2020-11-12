import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { TypedAction } from "@ngrx/store/src/models";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import * as prepareActions from './hangers-prepare.actions';


@Injectable()
export class HangersPrepareEffects {
  constructor(
      protected readonly action$: Actions,
      private readonly store$: Store<any>,
  ) {}


}