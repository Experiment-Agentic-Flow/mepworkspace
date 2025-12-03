import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';

@Injectable()
export class PublishAnnotationEventsEffects {
  constructor(private actions$: Actions) {}
}
