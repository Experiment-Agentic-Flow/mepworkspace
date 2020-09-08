import { TestBed } from '@angular/core/testing';
import { of, EMPTY, Observable } from 'rxjs';
import { EstimatesFacade, Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { LuckinsDataAccessStateService } from './luckins-data-access-state.service';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { sub } from 'date-fns';

describe('LuckinsDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LuckinsDataAccessStateService, 
        { provide: EstimatesFacade, useValue: {} },
        { provide: ApplicationSettingsFacade, useValue: {} }, 
      ]
    });
  });

  it('should be created', () => {
    const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' }
    });
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
    estimatesFacadeStub.selectedEstimates$ = of(<any>{});

    const subject = TestBed.inject(LuckinsDataAccessStateService);
    expect(subject).toBeDefined();
  });

  describe('customerIdentifier', ()=> {
    it('should generate a customerIdentifier that for a company in the UK region', () => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
         regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' }
      });
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimatesFacadeStub.selectedEstimates$ = of(<any>{});

      const subject = TestBed.inject(LuckinsDataAccessStateService);

      const customerIdentifier = [];      
      subject.customerIdentifier$.subscribe(result => customerIdentifier.push(result));

      expect(customerIdentifier).toEqual([`CustomerIdentifier uk-luckins-identifier`]);  
    });  
    
    it('should generate a customerIdentifier that for a company in the UK region', () => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
         regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' }
       });
       const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimatesFacadeStub.selectedEstimates$ = of(<any>{});

      const subject = TestBed.inject(LuckinsDataAccessStateService);

      const customerIdentifier = [];      
      subject.customerIdentifier$.subscribe(result => customerIdentifier.push(result));

      expect(customerIdentifier).toEqual([`CustomerIdentifier uk-luckins-identifier`]);  
    });  

    it('should generate a customerIdentifier that for a company in the swiss region with French language', () => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
         region: "CH",
         regionSettings: { FRCH: { luckinsIdentifier: 'fr-luckins-identifier' } }
       });
       const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimatesFacadeStub.selectedEstimates$ = of(<any>{ contentLanguage: 'fr-CH' });

      const subject = TestBed.inject(LuckinsDataAccessStateService);

      const customerIdentifier = [];      
      subject.customerIdentifier$.subscribe(result => customerIdentifier.push(result));

      expect(customerIdentifier).toEqual([`CustomerIdentifier fr-luckins-identifier`]);  
    });  

    it('should generate a customerIdentifier that for a company in the swiss region with German language', () => {
      const appSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
      appSettingsFacadeStub.companySettings$ = of(<any>{
         region: "CH",
         regionSettings: { DECH: { luckinsIdentifier: 'de-luckins-identifier' } }
       });
       const estimatesFacadeStub = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimatesFacadeStub.selectedEstimates$ = of(<any>{ contentLanguage: 'de-CH' });

      const subject = TestBed.inject(LuckinsDataAccessStateService);

      const customerIdentifier = [];      
      subject.customerIdentifier$.subscribe(result => customerIdentifier.push(result));

      expect(customerIdentifier).toEqual([`CustomerIdentifier de-luckins-identifier`]);  
    });  
  });  
});
