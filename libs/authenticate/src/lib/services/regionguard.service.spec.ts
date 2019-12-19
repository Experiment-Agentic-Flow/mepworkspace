import { TestBed } from '@angular/core/testing';

import { RegionGuardService } from './regionguard.service';
import { of } from 'rxjs';
import { CustomerFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

fdescribe('RegionSelectionService', () => {

  const routerStub: Router = <any>{
    navigate: () => {}
  };

  const customerFacadeStub: CustomerFacade = <any>{
    get selectedCustomer$() {
      return of(<any>{ accountId: 'testId123' });
    },
    get region$() {
      return of(null);
    },
    get isCustomerSettingsPending$() {
      return of(false);
    },
    loadCustomerSettings() {}
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: Router, useValue: routerStub }
      ]
    });
  });

  it('should be created', () => {
    const service: RegionGuardService = TestBed.get(RegionGuardService);
    expect(service).toBeTruthy();
  });

  it('canActivate should filter null customer', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'selectedCustomer$').and.returnValue(of(null));
    const regionSpy = spyOnProperty(customerFacade, 'region$');
    const loadCustomerSettingsSpy = spyOn(customerFacade, 'loadCustomerSettings');

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    
    const service: RegionGuardService = TestBed.get(RegionGuardService);
    service.canActivate();

    expect(loadCustomerSettingsSpy).toHaveBeenCalledTimes(0);
    expect(regionSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledTimes(0);
  });

  it('canActivate should filter null customer accountId', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    spyOnProperty(customerFacade, 'selectedCustomer$').and.returnValue(of(<any>{ accountId: null }));
    const loadCustomerSettingsSpy = spyOn(customerFacade, 'loadCustomerSettings');
    const regionSpy = spyOnProperty(customerFacade, 'region$');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    
    const service: RegionGuardService = TestBed.get(RegionGuardService);
    
    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(0);
    expect(emits[0]).toEqual(undefined);

    expect(loadCustomerSettingsSpy).toHaveBeenCalledTimes(0);
    expect(regionSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledTimes(0);
  });

  it('canActivate should return true (navigate to /estimates) when region is already set', () => {
    const customerFacade = TestBed.get(CustomerFacade);
    const regionSpy = spyOnProperty(customerFacade, 'region$').and.returnValue(of('UK'));
    const loadCustomerSettingsSpy = spyOn(customerFacade, 'loadCustomerSettings');

    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    
    const service: RegionGuardService = TestBed.get(RegionGuardService);  

    const emits = [];
    service.canActivate().subscribe(value => {
      emits.push(value);
    });

    expect(emits.length).toBe(1);
    expect(emits).toEqual([true]);

    expect(loadCustomerSettingsSpy).toHaveBeenCalledTimes(0);
    expect(regionSpy).toHaveBeenCalledTimes(1);
    expect(routerSpy).toHaveBeenCalledTimes(0);     
  });
});
