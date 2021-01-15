import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';

@Injectable({
  providedIn: 'root'
})
export class WbsFacade {
  constructor(private store: Store<WbsPartialState>) {}
}
