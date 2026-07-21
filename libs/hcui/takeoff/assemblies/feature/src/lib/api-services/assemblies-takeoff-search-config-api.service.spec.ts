import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AssembliesTakeoffSearchConfigApiService } from './assemblies-takeoff-search-config-api.service';
import { AssembliesTakeoffSearchConfigFactoryService } from '../services/assemblies-takeoff-search-config-factory.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';

describe('AssembliesTakeoffSearchConfigApiService', () => {
  let service: AssembliesTakeoffSearchConfigApiService;

  const mockConfigs: ContentSearchProviderConfig[] = [
    {
      providerName: 'Assemblies',
      providerKey: 'assemblies',
      searchAdapter: {} as any,
      components: {
        resultsComponent: {
          componentOverride: undefined,
          componentConfig: {} as any,
        },
      },
    } as ContentSearchProviderConfig,
  ];

  const factoryMock = {
    searchProviderConfigs$: of(mockConfigs),
  } as Partial<AssembliesTakeoffSearchConfigFactoryService> as AssembliesTakeoffSearchConfigFactoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AssembliesTakeoffSearchConfigApiService,
        { provide: AssembliesTakeoffSearchConfigFactoryService, useValue: factoryMock },
      ],
    });

    service = TestBed.inject(AssembliesTakeoffSearchConfigApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose searchProviderConfigs$ from factory service', (done) => {
    service.searchProviderConfigs$.subscribe((configs) => {
      expect(configs).toEqual(mockConfigs);
      done();
    });
  });
});
