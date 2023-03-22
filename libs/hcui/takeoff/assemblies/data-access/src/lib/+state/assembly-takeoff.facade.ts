import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

@Injectable({ providedIn: 'any' })
export class AssemblyTakeoffFacade {
  constructor(private store: Store<any>) {}
}
