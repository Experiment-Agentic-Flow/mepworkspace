import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';

import { AssembliesService } from '../../services/assemblies.service';
import * as AiDesignationsActions from './ai-designations.actions';

@Injectable()
export class AiDesignationsEffects {

  constructor(
    private readonly actions$: Actions,
    private assembliesService: AssembliesService  ) {}
 

}
