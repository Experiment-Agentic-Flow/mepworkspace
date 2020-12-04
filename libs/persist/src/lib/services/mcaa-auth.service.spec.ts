import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { LogsFacade } from '@hcworkspace/logger';
import { McaaAuthService } from './mcaa-auth.service';
import { PersistConfigService } from '../config/services/persist-config.service';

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
});