import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { DesignationTakeoffSearchConfigFactoryService } from '../../../../../designations/feature/src/lib/services/designation-takeoff-search-config-factory.service';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';

describe('DesignationTakeoffSearchConfigFactoryService ', () => {
  beforeEach(() => {
    const workbenchAssembliesApi = {
      getDesignationsSearchConfig: () => of(<any>{}),
    };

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
      providers: [
        DesignationTakeoffSearchConfigFactoryService,
        { provide: WorkbenchAssembliesApi, useFactory: () => workbenchAssembliesApi },
      ],
    });
  });

  describe('searchProviderConfigs$', () => {
    it('should return workbenchAssembliesSearchConfig assemblies content provider', () => {
      const workbenchAssembliesSearchConfig = {
        providerKey: WORKBENCH_ASSEMBLIES_PROVIDER_KEY,
      } as ContentSearchProviderConfig;
      const workbenchAssembliesApi = TestBed.inject(WorkbenchAssembliesApi);
      jest.spyOn(workbenchAssembliesApi, 'getDesignationsSearchConfig')
        .mockReturnValue(of(workbenchAssembliesSearchConfig));

      const subject = TestBed.inject(DesignationTakeoffSearchConfigFactoryService);
      const emits = [];

      subject.getDesignationsSearchConfigs().subscribe((providerConfigs) => emits.push(providerConfigs));

      expect(emits[0]).toEqual([workbenchAssembliesSearchConfig]);
    });
  });
});