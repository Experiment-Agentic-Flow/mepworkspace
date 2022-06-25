import { ClientService } from './../client.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { IpaddressEffects } from './ipaddress.effects';
import { IpAddressConfigService } from '../config/services/ipaddress-config.service';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { IpAddressLoad, IpAddressLoadSuccess } from './ipaddress.actions';
import { IpAddressConfig } from '../config/models/ipaddress-config';

describe('IpaddressEffects', () => {
  let actions$: Observable<any>;
  let ipEffects: IpaddressEffects;
  const ipConfig: IpAddressConfig = <any>{};
  const clientServiceStub: ClientService = <any>{
    getUserIp() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        IpaddressEffects,
        { provide: IpAddressConfigService, useFactory: () => ipConfig },
        { provide: ClientService, useFactory: () => clientServiceStub },
        provideMockActions(() => actions$),
      ],
    });

    ipEffects = TestBed.inject<IpaddressEffects>(IpaddressEffects);
  });

  it('should be created', () => {
    expect(ipEffects).toBeTruthy();
  });

  it('should return an IpaddressLoaded action with the ip address from service', () => {
    actions$ = of(new IpAddressLoad());

    const clientService = TestBed.inject(ClientService);
    const ipData = { ip: '1.20.31.22' };
    const serviceSpy = spyOn(clientService, 'getUserIp').and.returnValue(Promise.resolve(ipData));

    const ipResult = [];
    ipEffects.loadIpAddress$.subscribe((res) => {
      ipResult.push(res);
      expect(res).toEqual(new IpAddressLoadSuccess(ipData.ip));
    });

    expect(serviceSpy).toHaveBeenCalledTimes(1);
  });
});
