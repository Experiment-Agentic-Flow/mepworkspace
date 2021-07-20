import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { SettingsResolverService } from './settings-resolver.service';
import { hot } from 'jasmine-marbles';
import { SharedSettingsFacade, UserSettingsActionTypes } from '@hcworkspace/shared/settings/data-access';
import { Store } from '@ngrx/store';


describe('SettingsResolverService', () => {
  const sharedSettingsFacadeStub: SharedSettingsFacade = <any>{
    loadSettings() { },
    get userAppAndCustomerDataLoaded$() { return; }
  };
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
    const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
    spyOnProperty(sharedSettingsFacade, 'userAppAndCustomerDataLoaded$').and.returnValue(hot('-b', { b: true }));

    service.resolve();
    expect(service).toBeTruthy();
  });

  it('should resolve when settings are loaded', () => {
    const sharedSettingsFacade = TestBed.inject(SharedSettingsFacade);
    spyOnProperty(sharedSettingsFacade, 'userAppAndCustomerDataLoaded$').and.returnValue(hot('-b', { b: true }));

    let hasSucceeded = false;
    service.resolve().subscribe(
      (result) => { hasSucceeded = result; },
    );

    expect(hasSucceeded).toBeFalsy();
  });

});


