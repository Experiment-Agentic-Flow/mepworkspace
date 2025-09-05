import { TestBed } from '@angular/core/testing';
import { IndustriesConfigService } from '@hcworkspace/shared/estimating/industries/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';
import { IndustryProviderService } from './industry-provider.service';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('IndustryProviderService', () => {
  let service: IndustryProviderService;
  let industriesConfigService: IndustriesConfigService;

  beforeEach(() => {
    industriesConfigService = MockService(IndustriesConfigService, {
      get industries() {
        return undefined; // Default to undefined for tests
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [IndustryProviderService, { provide: IndustriesConfigService, useValue: industriesConfigService }],
    });
    service = TestBed.inject(IndustryProviderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getIndustries', () => {
    it('should return all industries when config service has no industries defined', () => {
      jest.spyOn(industriesConfigService, 'industries', 'get').mockReturnValue(undefined);

      const result = service.getIndustries();

      expect(result.length).toBe(Object.values(Industry).length);
      expect(result.map((i) => i.type)).toEqual(Object.values(Industry));
    });

    it('should return industries from config service when defined', () => {
      const configIndustries: Industry[] = [Industry.Electrical, Industry.Mechanical];
      jest.spyOn(industriesConfigService, 'industries', 'get').mockReturnValue(configIndustries);

      const result = service.getIndustries();

      expect(result.length).toBe(configIndustries.length);
      expect(result.map((i) => i.type)).toEqual(configIndustries);
    });

    it('should create industry data with translated labels', () => {
      jest.spyOn(industriesConfigService, 'industries', 'get').mockReturnValue([Industry.Electrical]);

      const result = service.getIndustries();

      expect(result[0]).toEqual({
        type: Industry.Electrical,
        name: `sharedIndustries.industry.${Industry.Electrical.toLowerCase()}`,
      });
    });
  });
});
