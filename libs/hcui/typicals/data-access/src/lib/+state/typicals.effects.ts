import { Inject, Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';
import { TypicalsService } from '../services/typicals.service';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
    private toastService: MepToastService
  ) {}

  createTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.createTypical),
      switchMap((action) => {
        return this.typicalsService.createTypical().pipe(
          map((result) => {
            if (result == true) {
              return TypicalsActions.typicalCreateSuccess({ response: result });
            } else {
              return;
            }
          })
        );
      })
    )
  );

  typicalCreateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.typicalCreateSuccess),
      map(() => this.toastService.success(this.translocoService.translate('typicals.workBreakdown.addTypicalSucces')))
    )
  );
}
