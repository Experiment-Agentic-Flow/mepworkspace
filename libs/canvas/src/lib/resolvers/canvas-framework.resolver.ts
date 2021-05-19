import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { IMEPCanvas } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { Observable } from 'rxjs';
import { first, switchMap } from 'rxjs/operators';

/**
 * If feature flags allow, lazy loads and resolves with the new CanvasManager instance implementation.
 */
@Injectable({
  providedIn: 'root',
})
export class CanvasFrameworkResolver implements Resolve<any> {
  constructor(private stateService: StateService) {}

  resolve(): Observable<IMEPCanvas | null> {
    return this.stateService.newCanvasFramework$.pipe(
      switchMap((newCanvasFramework) => {
        if (!newCanvasFramework) {
          return Promise.resolve(null);
        }

        return import('@hcworkspace/shared/canvas-framework/util').then((x) => new x.CanvasManager());
      }),
      first()
    );
  }
}
