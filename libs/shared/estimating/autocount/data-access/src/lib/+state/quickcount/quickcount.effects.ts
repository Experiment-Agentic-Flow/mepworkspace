import { Injectable } from '@angular/core';
import { QuickcountProcessRequest } from '@hcworkspace/shared/estimating/autocount/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map } from 'rxjs/operators';
import { QuickcountService } from '../../services/quickcount.service';
import * as QuickcountActions from './quickcount.actions';

@Injectable()
export class QuickcountEffects {
  constructor(
    private actions$: Actions,
    private quickCountService: QuickcountService,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}
  
  loadProcessResult$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuickcountActions.loadProcessResult),
      concatMap((action) => {
        return this.quickCountService.getProcessResult(action.processId).pipe(
          map((result) => {
            return QuickcountActions.loadProcessResultSuccess({ result });
          }),
          catchError((error) => {
            return of(QuickcountActions.loadProcessResultFailure({ error }));
          })
        );
      })
    )
  );

  processDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(QuickcountActions.processDrawing),
      concatMap((action) => {
        const request = {
          fileUrl: action.drawingUrl,
          fileName: action.drawingFileName,
        } as QuickcountProcessRequest;
        return this.quickCountService.createProcessRequest(request).pipe(
          map((result) => {
            const message = this.translocoService.translate('automateTakeoff.action.processStartedSuccess');
            this.toastService.success(message, undefined, 5000);

            return QuickcountActions.processDrawingSuccess({ processId: result?.data?.id });
          }),
          catchError((error) => {
            const message = this.translocoService.translate('automateTakeoff.action.processStartedFailure');
            this.toastService.error(message, undefined, 5000);
            return of(QuickcountActions.processDrawingFailure({ error }));
          })
        );
      })
    )
  );
}
