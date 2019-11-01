import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';
import { IpaddressEffects } from './ipaddress.effects';
import { IpaddressConfig } from '@hcworkspace/ipaddress';
import { IpaddressConfigService } from '../config/services/ipaddress-config.service';

describe('IpaddressEffects', () => {
  let actions$: Observable<any>;
  let effects: IpaddressEffects;
  const ipConfig: IpaddressConfig = <any>{};
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        IpaddressEffects,
        { provide: IpaddressConfigService, useFactory: () => ipConfig },
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.get<IpaddressEffects>(IpaddressEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
