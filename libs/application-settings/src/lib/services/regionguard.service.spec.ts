import { TestBed } from '@angular/core/testing';
import { RegionGuardService } from './regionguard.service';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { AppSettingsStateService } from '../application-services/state.service';

describe('RegionGuardService', () => {
  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const appSettingsStateServiceStub: AppSettingsStateService = <any>{
    get selectedCustomer$() {
      return of(<any>{ accountId: 'testId123' });
    },
    get featureFlagsLoaded$() {
      return of(true);
    }
  };

  const applicationSettingsFacade: ApplicationSettingsFacade = <any>{
    get companySettings$() {
      return of(<any>{ region: null });
    },
    get isCompanySettingsPending$() {
      return of(false);
    },
    loadCompanySettings() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: AppSettingsStateService, useFactory: () => appSettingsStateServiceStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: Router, useValue: routerStub }
      ]
    });
  });

  it('should be created', () => {
    const service: RegionGuardService = TestBed.get(RegionGuardService);
    expect(service).toBeTruthy();
  });

  it('canActivate should filter null customer', () => {
    const appSettingsStateServiceStub = TestBed.get(AppSettingsStateService);
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    spyOnProperty(appSettingsStateServiceStub, 'selectedCustomer$').and.returnValue(of(null));
    const loadCompanySettingsSpy = spyOn(applicationSettingsFacade, 'loadCompanySettings');

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    const service: RegionGuardService = TestBed.get(RegionGuardService);
    service.canActivate();

    expect(loadCompanySettingsSpy).not.toHaveBeenCalled();
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('canActivate should filter null customer accountId', () => {
    const appSettingsStateServiceStub = TestBed.get(AppSettingsStateService);
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    spyOnProperty(appSettingsStateServiceStub, 'selectedCustomer$').and.returnValue(of(<any>{ accountId: null }));
    const loadCompanySettingsSpy = spyOn(applicationSettingsFacade, 'loadCompanySettings');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    const service: RegionGuardService = TestBed.get(RegionGuardService);

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(0);
    expect(emits[0]).toEqual(undefined);

    expect(loadCompanySettingsSpy).not.toHaveBeenCalled();
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('canActivate should filter when featureFlagsLoaded$ is false', () => {
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    const appSettingsStateServiceStub = TestBed.get(AppSettingsStateService);
    spyOnProperty(appSettingsStateServiceStub, 'featureFlagsLoaded$').and.returnValue(of(false));
    const loadCompanySettingsSpy = spyOn(applicationSettingsFacade, 'loadCompanySettings');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    const service: RegionGuardService = TestBed.get(RegionGuardService);

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(0);
    expect(emits[0]).toEqual(undefined);

    expect(loadCompanySettingsSpy).not.toHaveBeenCalled();
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('canActivate should return true when region is already set', () => {
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK' }));
    const service: RegionGuardService = TestBed.get(RegionGuardService);

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits).toEqual([true]);
  });

  it('canActivate should return true when region is not saved in state', () => {
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    //first return is when region is not set in state, 2nd return is when region was set in state by loadCompanySettings action
    spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValues(
      of(<any>{ region: null }),
      of(<any>{ region: 'UK' })
    );

    const service: RegionGuardService = TestBed.get(RegionGuardService);

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits).toEqual([true]);
  });

  it('canActivate should return false when region is not saved in state and settings are not found in db', () => {
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    //first return is when region is not set in state, 2nd return is when region was not found in database
    spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValues(
      of(<any>{ region: null }),
      of(<any>{ region: '' })
    );
    const service: RegionGuardService = TestBed.get(RegionGuardService);

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits).toEqual([false]);
  });

  it('canActivate should redirect to /region when region is not saved in state and settings are not found in db', () => {
    const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
    //first return is when region is not set in state, 2nd return is when region was not found in database
    spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValues(
      of(<any>{ region: null }),
      of(<any>{ region: '' })
    );

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    const service: RegionGuardService = TestBed.get(RegionGuardService);
    service.canActivate().subscribe();

    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });
});
