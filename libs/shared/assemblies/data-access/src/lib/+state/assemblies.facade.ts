import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

@Injectable()
export class AssembliesFacade {
  constructor(private readonly store: Store) {}
}
