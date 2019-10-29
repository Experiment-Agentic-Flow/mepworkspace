import { switchMap, map, take, catchError } from 'rxjs/operators';
import { ClientService } from './../client.service';
import { IpaddressLoaded } from './ipaddress.actions';
import { Injectable } from '@angular/core';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { AuthActionTypes } from '@hcworkspace/persist';

@Injectable()
export class IpaddressEffects {
  constructor(private actions$: Actions, private clientService: ClientService) {}

  @Effect()
  loadIpAddress$ = this.actions$.pipe(
    ofType(AuthActionTypes.SessionAcquired),
    switchMap(() =>
      this.clientService.getUserIp().pipe(
        take(1),
        map((data: any) => {
          return new IpaddressLoaded(data.ip);
        })
        // catchError() TODO
      )
    )
  );
}
