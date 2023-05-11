import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('ApplicationSettingsDataAccessStateService', () => {
  const customerFacade = <any>{
    selectedCustomer$: of(),
    sku$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacade },
      ],
    });
  });

  it('should provide the customerName', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.customerName$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Account Name');
  });

  it('should provide an application identifier', () => {
    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.applicationId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(environment.applicationId);
  });

  it('should stub the luckins requirement', () => {
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    expect(() => subject.createLuckinsCustomer('', '').subscribe()).not.toThrow();
  });
});
