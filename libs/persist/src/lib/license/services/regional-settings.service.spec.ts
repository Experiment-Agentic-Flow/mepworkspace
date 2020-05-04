import { TestBed } from '@angular/core/testing';
import { RegionalSettingsService } from './regional-settings.service';
import { StoreModule } from '@ngrx/store';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { CustomerFacade } from '../../+state/license/customer.facade';
import { USSettings, CASettings, Region } from '@hcworkspace/data-models/estimate-models';

let stateServiceStub: StateService = <any>{
  createLuckinsCustomer: () => {},
  createContractManagementDb: () => {}
};

let customerFacadeStub: CustomerFacade = <any>{
  selectedCustomer$: of(<any>{ accountId: '123', accountName: 'name' })
};

describe('RegionalSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        RegionalSettingsService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub }
      ]
    })
  );

  it('should be created', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    expect(service).toBeTruthy();
  });

  it('should return UKSettings typeof object for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe(value => {
      ukSettings.push(value);
    });
    expect(ukSettings).not.toBeNull();
    expect(ukSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(ukSettings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  it('should throw an error if identifier is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
      ukSettings.push(value);
    }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0]==="Luckins identifier is invalid!");
  });

  it('should throw an error if the response from Contract Management is undefined for "UK" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = undefined;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const ukSettings = [];
    service.buildSettings('UK').subscribe({
      error: value => {
      ukSettings.push(value);
    }
    });

    expect(ukSettings.length).toEqual(1);
    expect(ukSettings[0]==="Contract management database creation failed!");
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

  it('should return CHSettings typeof object for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = true;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe(value => {
      chSettings.push(value);
    });
    expect(chSettings).not.toBeNull();
    expect(chSettings[0].luckinsIdentifier).toEqual(identifier);
    expect(chSettings[0].contractManagementEnabled).toEqual(contractManagementEnabled);
  });

  it('should throw an error if identifier is undefined for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = undefined;
    const contractManagementEnabled = true;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
      chSettings.push(value);
    }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0]==="Luckins identifier is invalid!");
  });

  it('should throw an error if the response from Contract Management is undefined for "CH" region', () => {
    const service: RegionalSettingsService = TestBed.get(RegionalSettingsService);
    const identifier = '12333';
    const contractManagementEnabled = undefined;

    spyOn(stateServiceStub, 'createLuckinsCustomer').and.returnValue(of(identifier));
    spyOn(stateServiceStub, 'createContractManagementDb').and.returnValue(of(contractManagementEnabled));

    const chSettings = [];
    service.buildSettings('CH').subscribe({
      error: value => {
      chSettings.push(value);
    }
    });

    expect(chSettings.length).toEqual(1);
    expect(chSettings[0]==="Contract management database creation failed!");
  });
});
