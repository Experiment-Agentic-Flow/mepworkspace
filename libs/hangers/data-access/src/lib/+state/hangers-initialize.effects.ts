import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromHangers from './hangers.reducer';
import * as HangersInitializeActions from './hangers-initialize.actions';
import { Store } from '@ngrx/store';


@Injectable()
export class HangersInitializeEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly store$: Store<any>
    //private readonly appParametersService: AppParametersService,
    //private readonly configService: AppConfigServiceProvider
  ) {}

// initDistribution$ = createEffect(() =>
//     this.actions$.pipe(
//       ofType(HangersInitializeActions.InitDistribution),
//       withLatestFrom(this.store$.select(store => store.Hangers)),
//       concatMap(([action, storeState]) => {
//         return this.configService.getDefaultUrl(this.appParametersService.getParamsFromUrl('platform'))
//         .pipe(map(platformUrl => {
//           if (
//             storeState.accessToken === '' ||
//             storeState.sessionId === '' ||
//             storeState.calculationKey === ''
//           ) {
//             const params = new Map<string, any>([
//               [
//                 'accessToken',
//                 {
//                   required: true,
//                   value: this.appParametersService.getParamsFromUrl(
//                     'access_token'
//                   )
//                 }
//               ],
//               [
//                 'sessionId',
//                 {
//                   required: true,
//                   value: this.appParametersService.getParamsFromUrl('session_id')
//                 }
//               ],
//               ['calcKey', { required: true, value: 'CALC-SW-EN12056' }],
//             ]);

//             const nullParams = Array.from(params)
//               .filter(e => e[1].required && e[1].value === null)
//               .map(e => e[0]);
//             if (nullParams.length > 0) {
//               return actions.InitCalculationFailed({ nullParams });
//             }

//             return actions.InitCalculationSuccess({
//               accessToken: params.get('accessToken').value,
//               sessionId: params.get('sessionId').value,
//               calcKey: params.get('calcKey').value,
//               platformURL: platformUrl,
//               successAction: action.successAction
//             });
//           }
//           return actions.InitCalculationNoAction();
//         }));
//       }),

//       )); 
}