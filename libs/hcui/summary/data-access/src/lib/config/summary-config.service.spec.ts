import { TestBed } from "@angular/core/testing";
import { SummaryConfigService } from "./summary-config.service";
import { environment } from '../../environments/environment';
import { environmentDev } from '../../environments/environment.dev';
import { environmentStg } from '../../environments/environment.stg';
import { environmentProd } from '../../environments/environment.prod';
import { environmentProdLocal } from '../../environments/environment.prod-local';
import { environmentProdEu } from '../../environments/environment.prod-eu';
import { environmentProdLocalEu } from '../../environments/environment.prod-local-eu';

describe('SummaryConfigService', () => {
    let service: SummaryConfigService;
  
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          SummaryConfigService,
          { provide: 'environment', useValue: '' }
        ]
      });
    });
  
    [
        { name: 'default', config: environment },
        { name: 'dev', config: environmentDev },
        { name: 'stg', config: environmentStg },
        { name: 'prod', config: environmentProd },
        { name: 'prod-eu', config: environmentProdEu },
        { name: 'prod-local', config: environmentProdLocal },
        { name: 'prod-local-eu', config: environmentProdLocalEu }
      ].forEach((testCase) => {
        it(`should set the serviceConfig property for ${testCase.name} environment`, () => {
            TestBed.overrideProvider('environment', { useValue: testCase.name });
            service = TestBed.inject(SummaryConfigService);
            expect(service.serviceConfig).toEqual(testCase.config);
      });
    })
});