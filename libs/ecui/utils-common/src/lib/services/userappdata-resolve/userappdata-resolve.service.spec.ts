import { TestBed } from '@angular/core/testing';

import { UserAppDataResolverService } from './userappdata-resolve.service';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { of, Observable } from 'rxjs';

describe('UserAppDataResolverService', () => {
  beforeEach(() => {
    const applicationSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      get userAppDataLoaded$() {
        return of({});
      }
    };

    TestBed.configureTestingModule({
      providers: [
        UserAppDataResolverService,
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub }
      ]
    });
  });

  it('should be created', () => {
    const service: UserAppDataResolverService = TestBed.inject(UserAppDataResolverService);
    expect(service).toBeTruthy();
  });

  it('should call userAppDataLoaded$ on resolve', () => {
    const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
    spyOnProperty(applicationSettingsFacade, 'userAppDataLoaded$').and.returnValue(of(true));

    const service: UserAppDataResolverService = TestBed.inject(UserAppDataResolverService);
    const emits = [];
    (service.resolve() as Observable<boolean>).subscribe(result => emits.push(result));

    expect(emits.length).toEqual(1);
    expect(emits[0]).toEqual(true);
  });
});
