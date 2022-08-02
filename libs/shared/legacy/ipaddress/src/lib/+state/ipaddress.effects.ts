import { switchMap, map } from 'rxjs/operators';
import { ClientService } from './../client.service';
import { IpAddressLoadSuccess, IpAddressActionTypes } from './ipaddress.actions';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';

@Injectable()
export class IpaddressEffects {
  constructor(private actions$: Actions, private clientService: ClientService) {}

  loadIpAddress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IpAddressActionTypes.IpAddressLoad),
      switchMap(() => this.clientService.getUserIp()),
      map((response) => new IpAddressLoadSuccess(response.ip))
    )
  );
}
