import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { SettingsResolverService } from './settings-resolver.service';
import { hot } from 'jasmine-marbles';
import { SharedSettingsFacade, UserSettingsActionTypes } from '@hcworkspace/shared/settings/data-access';
import { Store } from '@ngrx/store';


describe('SettingsResolverService', () => {
  const sharedSettingsFacadeStub: SharedSettingsFacade = <any>{ loadUserAppSettings() { }, get userAppDataLoaded$() { return; } };
  const storeStub = {
    dispatch() { }
  }
  let service: SettingsResolverService;
  let actions$: Observable<any> = <any>{};
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SharedSettingsFacade, useFactory: () => sharedSettingsFacadeStub },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    }).compileComponents();
    service = TestBed.inject(SettingsResolverService);
  });

  it('should be created', () => {
    service.resolve();
    expect(service).toBeTruthy();
  });

  it('should load the list of UserAppSettings', () => {

    const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
    const sharedSettingsFacadeSpy = spyOn(sharedSettingsFacade, 'loadUserAppSettings').and.callFake(() => { });;

    const userAppSettingsLoaded = UserSettingsActionTypes.UserAppSettingsLoaded;
    actions$ = hot('a', { a: userAppSettingsLoaded });

    spyOnProperty(sharedSettingsFacade, 'userAppDataLoaded$').and.returnValue(hot('-b', { b: false }));

    service.resolve();
    expect(sharedSettingsFacadeSpy).toHaveBeenCalled();
  });

});


