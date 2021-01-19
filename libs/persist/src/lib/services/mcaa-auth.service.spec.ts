import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { McaaAuthService } from './mcaa-auth.service';
import { PersistConfigService } from '../config/services/persist-config.service';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';

describe('McaaAuthService', () => {
  const logsFacade: LogsFacade = <any>{};

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => { }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => store },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: PersistConfigService, useValue: {} },
        McaaAuthService
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(McaaAuthService);
    expect(subject).toBeTruthy();
  });

  describe('isTokenValid', () => {
    it('should return the validitiy status of the MCAA token', () =>{
      const mcaaToken = "MCAA_123456581"
      const config: PersistConfig = TestBed.inject(PersistConfigService);
      config.mcaaWebLemURI = 'http://mcaa.service/weblemURI';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: McaaAuthService = TestBed.inject(McaaAuthService);

      subject.isTokenValid(<any> mcaaToken).subscribe();

      const req = httpTestingController.expectOne(`http://mcaa.service/weblemURI/members/member/${mcaaToken}`);
      expect(req.request.method).toEqual('POST');
    });
  });


});