import { Injectable } from '@angular/core';
import { Actions, createEffect } from '@ngrx/effects';

@Injectable()
export class WbsEffects {
  constructor(private actions$: Actions) {}
}
