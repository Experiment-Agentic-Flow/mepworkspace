import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { AssembliesTakeoffSearchConfigFactory } from './assemblies-takeoff-search-config.factory';

describe('AssembliesTakeoffSearchConfigFactory ', () => {
  const featureScopeName = 'topazAssembliesContentProvider';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssembliesTakeoffSearchConfigFactory,
        { provide: AssemblySearchAdapterFactory, useFactory: () => MockService(AssemblySearchAdapterFactory) },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should provide Topaz Assembly configuration', () => {
    const subject = TestBed.inject(AssembliesTakeoffSearchConfigFactory);
    let actualConfigs: ContentSearchProviderConfig[];
    subject.getSearchConfigs().subscribe((result) => (actualConfigs = result));

    expect(actualConfigs.length).toEqual(1);
    expect(actualConfigs[0].providerKey).toEqual('Assemblies');
  });
});
