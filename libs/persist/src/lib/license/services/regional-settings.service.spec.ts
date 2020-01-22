import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { USSettings, CASettings } from '../models/company-settings.model';
import { Region } from '../../+state/license/customer.reducer';
import { StoreModule } from '@ngrx/store';
import { StateService } from '../../aplication-services/state.service';
import { of } from 'rxjs';
import { LuckinsCustomer } from '@hcworkspace/luckinsmodule';
import { CustomerFacade } from '../../+state/license/customer.facade';

let stateServiceStub: StateService = <any> {
  createCustomer: () => {}
};

let customerFacadeStub: CustomerFacade = <any> {
  selectedCustomer$: of()
};

describe('RegionalSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [ StoreModule.forRoot({}) ],
      providers: [
        RegionalSettingsService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub} ]
    })
  );

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return UKSettings typeof object for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const luckinsCustomer: LuckinsCustomer = {
      identifier: "12333"
    }
    spyOn(stateServiceStub, 'createCustomer').and.returnValue(of(luckinsCustomer));

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(luckinsCustomer.identifier);

  });

  it('should return USSettings typeof object for "US" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const usSettings = [];
    service.buildSettings('US').subscribe(value => {
      usSettings.push(value);
    });
    expect(usSettings).not.toBeNull();
    expect(usSettings[0]).toEqual(jasmine.any(USSettings));
  });

  it('should return CASettings typeof object for "CA" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const caSettings = [];
    service.buildSettings('CA').subscribe(value => {
      caSettings.push(value);
    });

    expect(caSettings).not.toBeNull();
    expect(caSettings[0]).toEqual(jasmine.any(CASettings));
  });

  it('should return USSettings typeof object as default', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);

    const settings = [];
    service.buildSettings('SW' as Region).subscribe(value => {
      settings.push(value);
    });

    expect(settings).not.toBeNull();
    expect(settings[0]).toEqual(jasmine.any(USSettings));
  });
});
