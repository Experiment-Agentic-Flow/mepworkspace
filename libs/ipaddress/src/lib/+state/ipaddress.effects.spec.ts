import { ClientService } from './../client.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { IpaddressEffects } from './ipaddress.effects';
import { IpaddressConfig } from '@hcworkspace/ipaddress';
import { IpaddressConfigService } from '../config/services/ipaddress-config.service';
import { SessionAcquired } from '@hcworkspace/persist';
import { IpaddressLoaded } from './ipaddress.actions';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';

describe('IpaddressEffects', () => {
  let actions$: Observable<any>;
  let ipEffects: IpaddressEffects;
  const ipConfig: IpaddressConfig = <any>{};
  let clientServiceStub: ClientService = <any>{
    getUserIp() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        IpaddressEffects,
        { provide: IpaddressConfigService, useFactory: () => ipConfig },
        { provide: ClientService, useFactory: () => clientServiceStub },
        provideMockActions(() => actions$)
      ]
    });

    ipEffects = TestBed.get<IpaddressEffects>(IpaddressEffects);
  });

  it('should be created', () => {
    expect(ipEffects).toBeTruthy();
  });

  it('should return an IpaddressLoaded action with the ip address from service', () => {
    actions$ = of(new SessionAcquired());

    const clientService = TestBed.get(ClientService);
    const ipData = { ip: '1.20.31.22' };
    const serviceSpy = spyOn(clientService, 'getUserIp').and.returnValue(Promise.resolve(ipData));

    let ipResult = [];
    ipEffects.loadIpAddress$.subscribe(res => {
      ipResult.push(res);
      expect(res).toEqual(new IpaddressLoaded(ipData.ip));
    });

    expect(serviceSpy).toHaveBeenCalledTimes(1);
  });
});
